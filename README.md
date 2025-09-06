# Supabase Proxy Server

A simple proxy server to bypass Supabase domain restrictions in regions where `supabase.co` is blocked (like UAE).

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp env.example .env
   # Edit .env and add your Supabase URL
   ```

3. **Run the server:**
   ```bash
   npm start
   ```

## Environment Variables

- `SUPABASE_URL`: Your Supabase project URL (e.g., `https://your-project-id.supabase.co`)
- `PORT`: Port to run the proxy server (default: 3001)

## Usage

Once running, replace your Supabase URL in your application with:
```
http://your-proxy-domain.com/supabase
```

For example, if your original Supabase URL was:
```
https://abc123.supabase.co
```

Change it to:
```
http://your-proxy-domain.com/supabase
```

## Deployment Options

### Vercel
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy

### Railway
1. Connect your GitHub repository to Railway
2. Set environment variables in Railway dashboard
3. Deploy

### Render
1. Create a new Web Service
2. Connect your GitHub repository
3. Set environment variables
4. Deploy

## Testing

- Health check: `GET /health`
- Proxy endpoint: `GET /supabase/rest/v1/`

## Important Notes

- This is a community solution, not official Supabase support
- Test thoroughly before using in production
- Monitor performance and security
- Keep your proxy server updated

## Security Considerations

- The proxy forwards all headers and credentials
- Ensure your proxy server is properly secured
- Consider adding authentication if needed
- Monitor for abuse or unusual traffic patterns
