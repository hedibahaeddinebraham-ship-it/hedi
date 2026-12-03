import { spawn } from 'child_process';

const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new', '--remote-debugging-port=9229', '--disable-gpu'
]);

setTimeout(async () => {
  try {
    const tab = await (await fetch('http://127.0.0.1:9229/json/new?http://localhost:5173/etudes-de-cas', {method:'PUT'})).json();
    const ws = new WebSocket(tab.webSocketDebuggerUrl);
    const errors = [];
    ws.onopen = () => {
      ws.send(JSON.stringify({id: 1, method: 'Runtime.enable'}));
      setTimeout(() => {
        ws.send(JSON.stringify({
          id: 10,
          method: 'Runtime.evaluate',
          params: {
            expression: `({
              title: document.title,
              casesButtonsCount: document.querySelectorAll('button').length,
              iframeSrc: document.querySelector('iframe')?.src || null
            })`,
            returnByValue: true
          }
        }));
      }, 2000);
    };
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.method === 'Runtime.exceptionThrown') {
        errors.push(msg.params.exceptionDetails.text);
      }
      if (msg.id === 10) {
        console.log('Portfolio /etudes-de-cas Page Check:', msg.result.result.value);
        console.log('Errors:', errors.length);
        ws.close();
        chrome.kill();
      }
    };
  } catch(e) { console.error(e); chrome.kill(); }
}, 1500);

