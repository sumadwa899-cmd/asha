const express = require('express');
const multer = require('multer');
const Groq = require('groq-sdk');
const fs = require('fs');

const router = express.Router();

// Setup multer for temporary audio file storage
const upload = multer({ dest: 'uploads/' });

// Initialize Groq only if key exists to prevent crashing
const groq = process.env.GROQ_API_KEY 
  ? new Groq({ apiKey: process.env.GROQ_API_KEY }) 
  : null;

router.post('/process', upload.single('audio'), async (req, res) => {
  if (!groq) {
    return res.status(500).json({ message: 'GROQ_API_KEY is not configured in .env' });
  }

  if (!req.file) {
    return res.status(400).json({ message: 'No audio file uploaded. Please send multipart/form-data with an "audio" field.' });
  }

  try {
    // Groq requires the file to have a valid audio extension (.mp3, .wav, etc.)
    // Multer saves it without an extension, so we rename it first.
    const ext = req.file.originalname.split('.').pop();
    const newPath = req.file.path + '.' + ext;
    fs.renameSync(req.file.path, newPath);

    // 1. Transcribe audio using Groq's Whisper model
    const transcription = await groq.audio.transcriptions.create({
      file: fs.createReadStream(newPath),
      model: 'whisper-large-v3',
    });

    const transcribedText = transcription.text;

    // Clean up the temporary audio file
    fs.unlinkSync(newPath);

    // 2. Extract structured JSON using Groq's LLaMa 3 model
    const systemPrompt = `
      You are a medical data extraction assistant for ASHA workers in India.
      The user will provide a transcribed voice note about a patient visit.
      Extract the health data into the following exact JSON format. 
      Do not include markdown or extra text, just raw JSON.
      
      Expected JSON keys:
      - "systolic_bp" (integer or null)
      - "diastolic_bp" (integer or null)
      - "bleeding" (boolean: true/false)
      - "fetal_movement" (string: "Normal", "Reduced", "None", or null)
      - "hemoglobin" (number or null)
      - "notes" (string: brief summary of the condition or any other symptoms)
      
      If a piece of information is not mentioned, set its value to null.
    `;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant', // Fast and free for JSON extraction
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: transcribedText }
      ],
      response_format: { type: "json_object" }
    });

    const extractedData = JSON.parse(completion.choices[0].message.content);

    res.json({
      success: true,
      transcription: transcribedText,
      extracted_data: extractedData
    });

  } catch (error) {
    console.error('Error processing voice:', error);
    // Cleanup if error happened before unlink
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Error processing voice note', error: error.message });
  }
});

module.exports = router;
