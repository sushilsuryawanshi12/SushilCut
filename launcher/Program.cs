using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("SushilCut")]
[assembly: AssemblyDescription("SushilCut — Offline Creative Cutout, VFX & ASCII Studio")]
[assembly: AssemblyProduct("SushilCut")]
[assembly: AssemblyCopyright("Copyright (c) 2026 Sushil")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace SushilCut
{
    internal static class Program
    {
        private const string MutexName = @"Local\SushilCut_SingleInstance_v1";
        private const string WindowTitleMarker = "SushilCut";

        private static readonly Dictionary<string, byte[]> Assets = new Dictionary<string, byte[]>(StringComparer.OrdinalIgnoreCase);
        private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { "/", "text/html; charset=utf-8" },
            { "/index.html", "text/html; charset=utf-8" },
            { "/styles.css", "text/css; charset=utf-8" },
            { "/shapes.js", "application/javascript; charset=utf-8" },
            { "/fx.js", "application/javascript; charset=utf-8" },
            { "/app.js", "application/javascript; charset=utf-8" },
            { "/favicon.ico", "image/x-icon" }
        };

        private static volatile bool _running = true;

        [STAThread]
        private static int Main(string[] args)
        {
            bool createdNew;
            using (var mutex = new Mutex(true, MutexName, out createdNew))
            {
                if (!createdNew)
                {
                    MessageBox.Show(
                        "SushilCut is already running.",
                        "SushilCut",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Information
                    );
                    return 0;
                }

                LoadEmbeddedAssets();

                var listener = new TcpListener(IPAddress.Loopback, 0);
                listener.Start();
                int port = ((IPEndPoint)listener.LocalEndpoint).Port;

                var serverThread = new Thread(() => ServeLoop(listener))
                {
                    IsBackground = true
                };
                serverThread.Start();

                string url = "http://127.0.0.1:" + port + "/";

                try
                {
                    LaunchAppWindow(url);
                }
                catch (Exception ex)
                {
                    MessageBox.Show(
                        "Could not launch SushilCut: " + ex.Message,
                        "SushilCut",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error
                    );
                    return 1;
                }
                finally
                {
                    _running = false;
                    try { listener.Stop(); } catch { }
                }
            }

            return 0;
        }

        private static void LoadEmbeddedAssets()
        {
            var asm = Assembly.GetExecutingAssembly();
            Assets["/"] = ReadResource(asm, "index.html");
            Assets["/index.html"] = Assets["/"];
            Assets["/styles.css"] = ReadResource(asm, "styles.css");
            Assets["/shapes.js"] = ReadResource(asm, "shapes.js");
            Assets["/fx.js"] = ReadResource(asm, "fx.js");
            Assets["/app.js"] = ReadResource(asm, "app.js");
            Assets["/favicon.ico"] = ReadResource(asm, "favicon.ico");
        }

        private static byte[] ReadResource(Assembly asm, string name)
        {
            using (var stream = asm.GetManifestResourceStream(name))
            {
                if (stream == null)
                {
                    throw new InvalidOperationException("Missing embedded resource: " + name);
                }
                using (var ms = new MemoryStream())
                {
                    stream.CopyTo(ms);
                    return ms.ToArray();
                }
            }
        }

        private static void ServeLoop(TcpListener listener)
        {
            while (_running)
            {
                try
                {
                    TcpClient client = listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(_ => HandleClient(client));
                }
                catch (SocketException)
                {
                    if (!_running) break;
                }
                catch (ObjectDisposedException)
                {
                    break;
                }
            }
        }

        private static void HandleClient(TcpClient client)
        {
            using (client)
            {
                try
                {
                    client.ReceiveTimeout = 5000;
                    client.SendTimeout = 10000;
                    using (NetworkStream stream = client.GetStream())
                    using (var reader = new StreamReader(stream, Encoding.ASCII, false, 1024, true))
                    {
                        string requestLine = reader.ReadLine();
                        if (string.IsNullOrWhiteSpace(requestLine)) return;

                        string line;
                        while (!string.IsNullOrEmpty(line = reader.ReadLine())) { }

                        string[] parts = requestLine.Split(' ');
                        if (parts.Length < 2) return;

                        string method = parts[0].ToUpperInvariant();
                        string rawPath = parts[1];
                        int qIdx = rawPath.IndexOf('?');
                        if (qIdx >= 0) rawPath = rawPath.Substring(0, qIdx);

                        byte[] body;
                        string contentType;
                        string statusLine;

                        if (method != "GET" && method != "HEAD")
                        {
                            statusLine = "HTTP/1.1 405 Method Not Allowed";
                            contentType = "text/plain; charset=utf-8";
                            body = Encoding.UTF8.GetBytes("Method Not Allowed");
                        }
                        else if (Assets.TryGetValue(rawPath, out body))
                        {
                            statusLine = "HTTP/1.1 200 OK";
                            if (!MimeTypes.TryGetValue(rawPath, out contentType))
                            {
                                contentType = "application/octet-stream";
                            }
                        }
                        else
                        {
                            statusLine = "HTTP/1.1 404 Not Found";
                            contentType = "text/plain; charset=utf-8";
                            body = Encoding.UTF8.GetBytes("Not Found");
                        }

                        var header = new StringBuilder();
                        header.Append(statusLine).Append("\r\n");
                        header.Append("Content-Type: ").Append(contentType).Append("\r\n");
                        header.Append("Content-Length: ").Append(body.Length).Append("\r\n");
                        header.Append("Cache-Control: no-store\r\n");
                        header.Append("Connection: close\r\n\r\n");

                        byte[] headerBytes = Encoding.ASCII.GetBytes(header.ToString());
                        stream.Write(headerBytes, 0, headerBytes.Length);
                        if (method != "HEAD" && body.Length > 0)
                        {
                            stream.Write(body, 0, body.Length);
                        }
                        stream.Flush();
                    }
                }
                catch
                {
                    // Ignore transient client disconnects
                }
            }
        }

        private static string FindBrowserExecutable()
        {
            string localApp = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
            string pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);

            string[] candidates = new[]
            {
                Path.Combine(pf86, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(pf, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(localApp, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(pf, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(pf86, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(localApp, @"Google\Chrome\Application\chrome.exe")
            };

            foreach (string path in candidates)
            {
                if (!string.IsNullOrEmpty(path) && File.Exists(path))
                {
                    return path;
                }
            }
            return null;
        }

        private static void LaunchAppWindow(string url)
        {
            string browser = FindBrowserExecutable();
            if (browser == null)
            {
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
                Application.Run(new TrayFallbackContext());
                return;
            }

            string profileDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "SushilCut",
                "WebProfile"
            );
            Directory.CreateDirectory(profileDir);

            string arguments = string.Format(
                "--app=\"{0}\" --user-data-dir=\"{1}\" --window-size=1320,900 --no-first-run --no-default-browser-check --disable-background-mode",
                url,
                profileDir
            );

            var psi = new ProcessStartInfo
            {
                FileName = browser,
                Arguments = arguments,
                UseShellExecute = false
            };

            using (Process proc = Process.Start(psi))
            {
                if (proc == null)
                {
                    throw new InvalidOperationException("Failed to start browser app process.");
                }

                if (proc.WaitForExit(2000))
                {
                    bool appeared = false;
                    for (int i = 0; i < 40; i++)
                    {
                        if (HasOpenAppWindow())
                        {
                            appeared = true;
                            break;
                        }
                        Thread.Sleep(200);
                    }

                    if (appeared)
                    {
                        while (HasOpenAppWindow())
                        {
                            Thread.Sleep(400);
                        }
                    }
                }
                else
                {
                    proc.WaitForExit();
                }
            }
        }

        private static bool HasOpenAppWindow()
        {
            int selfPid = Process.GetCurrentProcess().Id;
            foreach (Process p in Process.GetProcesses())
            {
                try
                {
                    if (p.Id == selfPid) continue;
                    bool isBrowser =
                        p.ProcessName.Equals("msedge", StringComparison.OrdinalIgnoreCase) ||
                        p.ProcessName.Equals("chrome", StringComparison.OrdinalIgnoreCase);
                    if (isBrowser &&
                        p.MainWindowHandle != IntPtr.Zero &&
                        p.MainWindowTitle.StartsWith(WindowTitleMarker, StringComparison.Ordinal))
                    {
                        return true;
                    }
                }
                catch
                {
                    // Ignore inaccessible system processes
                }
            }
            return false;
        }

        private sealed class TrayFallbackContext : ApplicationContext
        {
            public TrayFallbackContext()
            {
                MessageBox.Show(
                    "SushilCut opened in your default browser.\nClick OK when you finish to close the local studio server.",
                    "SushilCut",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information
                );
                ExitThread();
            }
        }
    }
}
