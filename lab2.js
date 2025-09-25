// lab2.js
// CPAN-212-RNA LAB 2 - Modern Web Technologies
// Author: Kuldip Sahota 

const express = require('express');
const fs = require('fs').promises;
const app = express();
const PORT = process.env.PORT || 3000;

// --- Helper: simulateDelay(ms) returns a Promise that resolves after ms milliseconds
function simulateDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// --- 1) Simulated API using setTimeout (callback-style)
function getDataWithCallback(callback, fail = false) {
  // Simulate 1 second delay and then return object
  setTimeout(() => {
    if (fail) {
      return callback(new Error('Simulated callback error'), null);
    }
    const data = { id: Date.now(), name: 'Kuldip Sahota' }; 
    callback(null, data);
  }, 1000);
}

// --- 2) Same logic wrapped in a Promise
function getDataPromise(fail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) {
        return reject(new Error('Simulated promise error'));
      }
      const data = { id: Date.now(), name: 'Kuldip Sahota' };
      resolve(data);
    }, 1000);
  });
}

// --- 3) Async/await wrapper (uses getDataPromise internally)
async function getDataAsync(fail = false) {
  const data = await getDataPromise(fail);
  return data;
}

// --- Express endpoint: /callback
// Use callback-style simulated API call
app.get('/callback', (req, res) => {
  const fail = req.query.fail === 'true';
  getDataWithCallback((err, data) => {
    if (err) {
      console.error('Callback error:', err.message);
      return res.status(500).json({ success: false, error: err.message });
    }
    // success
    res.json({ success: true, source: 'callback', data });
  }, fail);
});

// --- Express endpoint: /promise
// Use the Promise-wrapped simulated API
app.get('/promise', (req, res) => {
  const fail = req.query.fail === 'true';
  getDataPromise(fail)
    .then((data) => {
      res.json({ success: true, source: 'promise', data });
    })
    .catch((err) => {
      console.error('Promise error:', err.message);
      res.status(500).json({ success: false, error: err.message });
    });
});

// --- Express endpoint: /async
// Use async/await version
app.get('/async', async (req, res) => {
  const fail = req.query.fail === 'true';
  try {
    const data = await getDataAsync(fail);
    res.json({ success: true, source: 'async', data });
  } catch (err) {
    console.error('Async error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- Express endpoint: /file
// Read a file asynchronously using fs.promises
// Create a file named data.txt in the same folder for testing.
app.get('/file', async (req, res) => {
  const filename = req.query.name || 'data.txt';
  const fail = req.query.fail === 'true';
  try {
    if (fail) throw new Error('Forced file-read failure for testing');
    const contents = await fs.readFile(filename, 'utf8');
    res.json({ success: true, filename, contents });
  } catch (err) {
    console.error('File error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- Express endpoint: /chain
// Chain multiple steps using simulateDelay:
// login -> fetch data -> render
app.get('/chain', async (req, res) => {
  const fail = req.query.fail === 'true';
  // records messages so it can both print and return them
  const messages = [];

  // Helper steps
  const login = async () => {
    await simulateDelay(500);
    if (fail) throw new Error('Login failed');
    messages.push('Logged in');
  };

  const fetchData = async () => {
    await simulateDelay(800);
    if (fail) throw new Error('Fetch data failed');
    // reuse the getDataPromise to simulate fetch
    const data = await getDataPromise(false);
    messages.push('Fetched data: ' + JSON.stringify(data));
    return data;
  };

  const render = async (data) => {
    await simulateDelay(300);
    if (fail) throw new Error('Render failed');
    messages.push('Rendered view for ' + data.name);
  };

  try {
    messages.push('Chain started');
    await login();
    const data = await fetchData();
    await render(data);
    messages.push('Chain finished');
    // Print to server console as well
    messages.forEach((m) => console.log('[chain] ' + m));
    res.json({ success: true, messages });
  } catch (err) {
    console.error('Chain error:', err.message);
    messages.push('Error: ' + err.message);
    res.status(500).json({ success: false, messages, error: err.message });
  }
});

// --- Root route with short info
app.get('/', (req, res) => {
  res.send(
    `<h3>Lab 2 endpoints:</h3>
    <ul>
      <li>/callback</li>
      <li>/promise</li>
      <li>/async</li>
      <li>/file (reads data.txt by default)</li>
      <li>/chain</li>
    </ul>
    <p>Append ?fail=true to endpoints to simulate an error (e.g. /promise?fail=true)</p>`
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`Lab2 server running on http://localhost:${PORT}`);
  console.log('Endpoints: /callback /promise /async /file /chain');
});
