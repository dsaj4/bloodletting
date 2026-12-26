import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { DEFAULT_PORT, SERVER_VERSION, createServer, root } from './server.mjs';

function openDefaultBrowser(url) {
  const child = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], {
    windowsHide: true, stdio: 'ignore',
  });
  child.on('error', () => console.warn(`无法自动打开浏览器，请手动访问 ${url}`));
  child.on('exit', code => {
    if (code) console.warn(`浏览器启动返回 ${code}，请手动访问 ${url}`);
  });
}

async function listenOnPort(server, port) {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      server.off('error', reject);
      resolve();
    });
  });
}

async function probeWorkbench(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/workspace`, {
      signal: AbortSignal.timeout(4000), redirect: 'error',
    });
    const state = response.ok ? await response.json() : null;
    const sameWorkspace = typeof state?.root === 'string' &&
      path.resolve(state.root).toLowerCase() === root.toLowerCase();
    return { sameWorkspace, serverVersion: state?.serverVersion || '' };
  } catch {
    return { sameWorkspace: false, serverVersion: '' };
  }
}

export async function launchWorkbench({ port = DEFAULT_PORT, openBrowser = openDefaultBrowser } = {}) {
  if (Number(process.versions.node.split('.')[0]) !== 24) {
    throw new Error(`需要 Node.js 24，当前为 ${process.version}。请切换版本后重试。`);
  }
  const server = createServer();
  let reused = false;
  let activePort = port;
  let replacedStale = false;
  try {
    await listenOnPort(server, port);
    activePort = server.address().port;
  } catch (error) {
    if (error.code !== 'EADDRINUSE') throw error;
    const probe = await probeWorkbench(port);
    if (!probe.sameWorkspace) {
      throw new Error(`端口 ${port} 已被其他程序或工作区占用，请先关闭该服务后重试。`);
    }
    if (probe.serverVersion === SERVER_VERSION) {
      reused = true;
    } else {
      // Stale version of THIS workspace is still occupying `port`.
      // Check if an updated instance is already running on a nearby fallback port; otherwise bind one.
      let foundFresh = false;
      for (let candidate = port + 1; candidate <= port + 10; candidate++) {
        const nextProbe = await probeWorkbench(candidate);
        if (nextProbe.sameWorkspace && nextProbe.serverVersion === SERVER_VERSION) {
          reused = true;
          activePort = candidate;
          foundFresh = true;
          break;
        }
      }
      if (!foundFresh) {
        let bound = false;
        for (let candidate = port + 1; candidate <= port + 10; candidate++) {
          try {
            await listenOnPort(server, candidate);
            activePort = server.address().port;
            bound = true;
            replacedStale = true;
            break;
          } catch (nextErr) {
            if (nextErr.code !== 'EADDRINUSE') throw nextErr;
          }
        }
        if (!bound) {
          throw new Error(`端口 ${port} 正在运行旧版工作台且备用端口均被占用，请先关闭旧的 Bloodletting Workbench 终端窗口后重试。`);
        }
      }
    }
  }
  const url = `http://127.0.0.1:${activePort}`;
  if (replacedStale) {
    console.log(`检测到端口 ${port} 仍运行旧版服务端，已自动在 ${url} 启动最新版工作台（${SERVER_VERSION}）。`);
    console.log(`提示：关闭先前旧版终端窗口后，下次启动将自动恢复 ${port} 端口。`);
  } else {
    console.log(`${reused ? '工作台已运行，直接打开' : '工作台已启动'}：${url}`);
  }
  if (!reused) console.log('保留此窗口；按 Ctrl+C 或关闭窗口可停止工作台。');
  openBrowser(url);
  return reused ? null : server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const options = process.argv.includes('--lab') ? {openBrowser: url => openDefaultBrowser(url + '/lab/')} : {};
  launchWorkbench(options).catch(error => {
    console.error(`启动失败：${error.message}`);
    process.exitCode = 1;
  });
}
