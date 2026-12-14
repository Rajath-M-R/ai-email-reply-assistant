import { useState } from "react";
import axios from "axios";
import {
  Box,
  Container,
  TextField,
  CircularProgress,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Chip,
  Divider,
} from "@mui/material";
import "./App.css";

function App() {
  const [emailContent, setEmailContent] = useState("");
  const [tone, setTone] = useState("professional");
  const [generatedReply, setGeneratedReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const response = await axios.post(
        "http://localhost:8080/api/email/generate",
        {
          emailContent,
          tone,
        }
      );

      setGeneratedReply(
        typeof response.data === "string"
          ? response.data
          : JSON.stringify(response.data)
      );
    } catch (err) {
      setError(
        "Failed to generate email reply. Please make sure the server is running and try again."
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedReply) return;
    await navigator.clipboard.writeText(generatedReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setEmailContent("");
    setGeneratedReply("");
    setError("");
    setCopied(false);
  };

  return (
    <Box className="app-wrapper">
      <Container maxWidth="md" className="app-container">
        {/* Header Section */}
        <Box className="app-header">
          <Box className="header-badge">
            <span>AI Email Assistant</span>
          </Box>
          <Typography variant="h3" component="h1" className="app-title">
            Email Reply Generator
          </Typography>
          <Typography variant="body1" className="app-subtitle">
            Paste any incoming email below, choose your preferred tone, and
            generate a ready-to-send reply in seconds.
          </Typography>
        </Box>

        {/* Main Card */}
        <Box className="generator-card">
          <Box className="section-header">
            <Typography variant="subtitle1" className="section-label">
              Original Email
            </Typography>
            <Typography variant="caption" className="char-count">
              {emailContent.length} characters
            </Typography>
          </Box>

          <TextField
            fullWidth
            multiline
            rows={6}
            variant="outlined"
            placeholder="Paste the email you received here..."
            value={emailContent}
            onChange={(e) => setEmailContent(e.target.value)}
            className="custom-textfield"
          />

          <Box className="controls-row">
            <FormControl fullWidth className="tone-select">
              <InputLabel id="tone-select-label">Reply Tone</InputLabel>
              <Select
                labelId="tone-select-label"
                value={tone}
                label="Reply Tone"
                onChange={(e) => setTone(e.target.value)}
              >
                <MenuItem value="">Default (Neutral)</MenuItem>
                <MenuItem value="professional">Professional</MenuItem>
                <MenuItem value="casual">Casual</MenuItem>
                <MenuItem value="friendly">Friendly</MenuItem>
                <MenuItem value="concise">Concise</MenuItem>
              </Select>
            </FormControl>

            {emailContent && (
              <Button
                variant="outlined"
                color="inherit"
                onClick={handleClear}
                className="clear-btn"
              >
                Clear
              </Button>
            )}
          </Box>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!emailContent.trim() || loading}
            fullWidth
            className="generate-btn"
          >
            {loading ? (
              <Box className="loading-state">
                <CircularProgress size={20} color="inherit" />
                <span>Generating Reply...</span>
              </Box>
            ) : (
              "Generate Reply"
            )}
          </Button>

          {error && (
            <Alert severity="error" className="error-alert">
              {error}
            </Alert>
          )}

          {generatedReply && (
            <>
              <Divider className="result-divider" />
              <Box className="result-section">
                <Box className="section-header">
                  <Box className="result-title-group">
                    <Typography variant="subtitle1" className="section-label">
                      Generated Reply
                    </Typography>
                    {tone && (
                      <Chip
                        label={tone.charAt(0).toUpperCase() + tone.slice(1)}
                        size="small"
                        className="tone-chip"
                      />
                    )}
                  </Box>

                  <Button
                    variant={copied ? "contained" : "outlined"}
                    color={copied ? "success" : "primary"}
                    size="small"
                    onClick={handleCopy}
                    className="copy-btn"
                  >
                    {copied ? "Copied!" : "Copy Reply"}
                  </Button>
                </Box>

                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  variant="outlined"
                  value={generatedReply}
                  onChange={(e) => setGeneratedReply(e.target.value)}
                  className="custom-textfield result-textfield"
                />
              </Box>
            </>
          )}
        </Box>
      </Container>
    </Box>
  );
}

export default App;