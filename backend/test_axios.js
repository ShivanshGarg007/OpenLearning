const axios = require('axios');
axios.post('https://insights-ai.info/api/apps/6960af55d740f6d891a60e24/integration-endpoints/Core/InvokeLLM', {
  prompt: "Say Hi"
}, {
  headers: { 'Content-Type': 'application/json', 'x-app-id': '6960af55d740f6d891a60e24' }
}).then(res => console.log(typeof res.data, res.data)).catch(console.error);
