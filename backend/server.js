require('dotenv').config();
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Initialize Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// --- ROUTES ---

// 1. Email/Password Signup
app.post('/auth/signup', async (req, res) => {
    const { email, password } = req.body;
    
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) return res.status(400).json({ error: error.message });
    res.status(200).json({ user: data.user, session: data.session });
});

// 2. Email/Password Login
app.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) return res.status(401).json({ error: error.message });
    res.status(200).json({ user: data.user, session: data.session });
});

// 3. Social Login Provider URL Generator
// Since Social Auth redirects the browser, the backend generates the URL, 
// passes it to the frontend, and the frontend redirects the user.
app.get('/auth/oauth/:provider', async (req, res) => {
    const { provider } = req.params; // e.g., 'google', 'github', 'azure' (outlook)
    
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
            redirectTo: 'http://localhost:3000/dashboard' // Your frontend URL
        }
    });

    if (error) return res.status(400).json({ error: error.message });
    res.status(200).json({ url: data.url });
});

// Start Server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});