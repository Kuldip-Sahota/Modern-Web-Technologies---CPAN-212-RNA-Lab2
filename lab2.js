// lab2.js
// CPAN-212-RNA LAB 2 - Modern Web Technologies
// Author: Kuldip Sahota

const express = require('express');
const fs = require('fs').promises;
const app = express();
const PORT = process.env.PORT || 3000;

// Helper: simulateDelay(ms) returns a Promise that resolves after ms milliseconds
function simulateDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 1) Simulated API using setTimeout (callback-style)
function getDataWithCallback(callback, fail = false) {
  setTimeout(() => {
    if (fail) return callback(new Error('Simulated callback error'), null);
    const data = { id: Date.now(), name: 'Kuldip Sahota' };
    callback(null, data);
  }, 1000);
}

// 2) Same logic wrapped in a Promise
function getDataPromise(fail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) return reject(new Error('Simulated promise error'));
      const data = { id: Date.now(), name: 'Kuldip Sahota' };
      resolve(data);
    }, 1000);
  });
}

// 3) Async/await wrapper (uses getDataPromise internally)
async function getDataAsync(fail = false) {
  const data = await getDataPromise(fail);
  return data;
}

// Express endpoint: /callback
// Use callback-style simulated API call
app.get('/callback', (req, res) => {
  const fail = req.query.fail === 'true';
  getDataWithCallback((err, data) => {
    if (err) {
      console.error('Callback error:', err.message);
      return res.status(500).json({ success: false, error: err.message });
    }
    res.json({ success: true, source: 'callback', data });
  }, fail);
});

// Express endpoint: /promise
// Use the Promise-wrapped simulated API
app.get('/promise', (req, res) => {
  const fail = req.query.fail === 'true';
  getDataPromise(fail)
    .then((data) => res.json({ success: true, source: 'promise', data }))
    .catch((err) => {
      console.error('Promise error:', err.message);
      res.status(500).json({ success: false, error: err.message });
    });
});

// Express endpoint: /async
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

// Express endpoint: /file
// Read a file asynchronously using fs.promises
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

// Express endpoint: /chain
// Chain multiple steps using simulateDelay and return short "steps" array:
// { "steps": ["Login complete", "Fetched user data", "Rendered UI"] }
app.get('/chain', async (req, res) => {
  const fail = req.query.fail === 'true';
  const steps = [];

  const login = async () => {
    await simulateDelay(500);
    if (fail) throw new Error('Login failed');
    steps.push('Login complete');
  };

  const fetchUserData = async () => {
    await simulateDelay(800);
    if (fail) throw new Error('Fetch data failed');
    // simulate an actual fetch timing; we don't include the data in steps
    await getDataPromise(false);
    steps.push('Fetched user data');
  };

  const renderUI = async () => {
    await simulateDelay(300);
    if (fail) throw new Error('Render failed');
    steps.push('Rendered UI');
  };

  try {
    await login();
    await fetchUserData();
    await renderUI();
    return res.json({ steps });
  } catch (err) {
    console.error('Chain error:', err.message);
    // return steps completed so far plus the error message
    return res.status(500).json({ steps, error: err.message });
  }
});

// Root route with short info
app.get('/', (req, res) => {
  res.send(
    `<h3>Lab 2 endpoints:</h3>
    <ul>
      <li>/callback</li>
      <li>/promise</li>
      <li>/async</li>
      <li>/file (reads data.txt by default)</li>
      <li>/chain (returns {"steps":[...]})</li>
    </ul>
    <p>Append ?fail=true to endpoints to simulate an error (e.g. /promise?fail=true)</p>`
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`Lab2 server running on http://localhost:${PORT}`);
  console.log('Endpoints: /callback /promise /async /file /chain');
});