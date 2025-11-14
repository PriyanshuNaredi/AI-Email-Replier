import React from 'react';
import { Box, Container, Typography, TextField, FormControl, InputLabel, Select, MenuItem, Button, CircularProgress } from '@mui/material';
import './App.css'
import axios from 'axios';

function App() {

  const [emailContent, setEmailContent] = React.useState("");
  const [tone, setTone] = React.useState("friendly");
  const [generatedReply, setGeneratedReply] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const handleSubmit = async () => {
    // Implementation for generating the reply
    setLoading(true);
    setError("");
    try{
      const response = await axios.post("http://localhost:8080/api/email/generate", {
        emailContent,
        tone
      });
      setGeneratedReply(typeof response.data === 'string' ? response.data : JSON.stringify(response.data));
    } catch (error) {
      setError("Failed to generate reply. Please try again.");
      console.log(error);
    }
    finally{
      setLoading(false);
    }
  }

  return (
    <>
      <Container maxWidth='md' sx={{py: 4}}>
        <Typography variant="h3" component="h1" gutterBottom>
          Email Reply Generator
        </Typography>

        <Box sx={{mx:4}}>
          <TextField fullWidth multiline rows={6} variant="outlined" label="Original Email Content" value={emailContent || ' '} onChange={(e) => setEmailContent(e.target.value)} sx={{ mb: 2}} />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>
              Tone (Optional)
            </InputLabel>
            <Select value={tone || 'friendly'} label={"Tone (Optional)"} onChange={(e) => setTone(e.target.value)}>
              <MenuItem value="friendly">Friendly</MenuItem>
              <MenuItem value="formal">Formal</MenuItem>
              <MenuItem value="concise">Concise</MenuItem>
              <MenuItem value="casual">Casual</MenuItem>
              <MenuItem value="urgent">Urgent</MenuItem>
              <MenuItem value="professional">Other</MenuItem>
            </Select>
          </FormControl>
          <Button fullWidth variant={'contained'} onClick={handleSubmit} disabled={loading || !emailContent}>
            {loading ? <CircularProgress size={24} /> : "Generate Reply"}
          </Button>
        </Box>

        {error && 
          (<Typography color="error" sx={{ mt: 2 }}>
            {error}
          </Typography>)
        }

        {generatedReply && (
          <Box sx={{ mt: 4, p: 2, border: '1px solid #ccc', borderRadius: 1, backgroundColor: '#f9f9f9' }}>
            <Typography variant="h6" gutterBottom>
              Generated Reply:
            </Typography>
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
              {generatedReply}
            </Typography>
            <Button variant='outlined' sx={{ mt: 2 }} onClick={() => navigator.clipboard.writeText(generatedReply)}>Copy to Clipboard</Button>
          </Box>
        )}

      </Container>
    </>
  )
}

export default App
