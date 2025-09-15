// backend/routes/applicantRoutes.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import PDFParser from 'pdf2json';

import Applicant from "../models/Applicant.js";

// ===== Initialize Express Router =====
const router = express.Router();

// ===== Get __dirname equivalent for ES modules =====
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===== Multer setup for file uploads =====
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Create uploads directory if it doesn't exist
        const uploadsDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});
const upload = multer({ storage });

// ===== PDF text extraction with pdf2json =====
async function extractTextFromPDF(filePath) {
    console.log("Starting PDF extraction for:", filePath);
    return new Promise((resolve, reject) => {
        try {
            const pdfParser = new PDFParser();
            let textContent = "";

            pdfParser.on("pdfParser_dataError", (errData) => {
                console.error("PDF parsing error:", errData.parserError);
                reject(new Error(errData.parserError));
            });

            pdfParser.on("pdfParser_dataReady", (pdfData) => {
                try {
                    console.log("PDF parsing completed successfully");
                    // Extract text from all pages
                    textContent = pdfParser.getRawTextContent();
                    console.log("Extracted text length:", textContent.length);
                    resolve(textContent);
                } catch (error) {
                    console.error("Error getting text content:", error);
                    reject(error);
                }
            });

            // Load the PDF file
            console.log("Loading PDF file...");
            pdfParser.loadPDF(filePath);
        } catch (error) {
            console.error("Error in PDF extraction setup:", error);
            reject(error);
        }
    });
}

// ===== Scoring Logic =====
function scoreApplicant(text) {
    console.log("Scoring applicant with text length:", text.length);
    const skills = ["javascript", "react", "node", "express", "mongodb", "python", "java", "sql"];
    const degreeKeywords = ["bsc", "msc", "phd", "degree", "bachelor", "master", "doctorate"];
    let score = 0;

    const lowerText = text.toLowerCase();
    console.log("Text sample:", lowerText.substring(0, 100) + "...");

    skills.forEach((skill) => {
        if (lowerText.includes(skill)) score += 10;
    });

    degreeKeywords.forEach((deg) => {
        if (lowerText.includes(deg)) score += 5;
    });

    const experienceKeywords = ["experience", "years", "senior", "lead", "manager"];
    experienceKeywords.forEach((exp) => {
        if (lowerText.includes(exp)) score += 3;
    });

    console.log("Final score:", score);
    return score;
}

// ===== Routes =====

// Upload applicant resume
router.post("/upload", upload.single("resume"), async (req, res) => {
    console.log("=== UPLOAD REQUEST STARTED ===");
    console.log("Request body:", req.body);
    console.log("Request file:", req.file);

    try {
        if (!req.file) {
            console.log("ERROR: No file uploaded");
            return res.status(400).json({ error: "No file uploaded" });
        }

        const filePath = req.file.path;
        console.log("File saved at:", filePath);

        // Extract text
        console.log("Starting text extraction...");
        const text = await extractTextFromPDF(filePath);
        console.log("Text extraction completed");

        // Score applicant
        console.log("Starting scoring...");
        const score = scoreApplicant(text);
        console.log("Scoring completed");

        // Save to DB
        console.log("Saving to database...");
        const applicant = new Applicant({
            name: req.body.name || "Unknown",
            email: req.body.email || "Unknown",
            resumeText: text.substring(0, 1000), // Store only first 1000 chars for debugging
            score,
        });
        
        await applicant.save();
        console.log("Database save completed");

        // Clean up
        console.log("Cleaning up temporary file...");
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log("File cleaned up");
        }

        console.log("=== UPLOAD COMPLETED SUCCESSFULLY ===");
        res.json({ message: "Applicant uploaded successfully", applicant });
        
    } catch (err) {
        console.error("=== UPLOAD ERROR ===");
        console.error("Error name:", err.name);
        console.error("Error message:", err.message);
        console.error("Error stack:", err.stack);
        console.error("=== END ERROR ===");

        // Clean up file if it exists
        if (req.file && fs.existsSync(req.file.path)) {
            try {
                fs.unlinkSync(req.file.path);
                console.log("Cleaned up file after error");
            } catch (cleanupError) {
                console.error("Error during cleanup:", cleanupError);
            }
        }
        
        res.status(500).json({ error: "Failed to process resume: " + err.message });
    }
});

// Test endpoint
router.get("/test", (req, res) => {
    console.log("Test endpoint called");
    res.json({ message: "Server is working!", timestamp: new Date().toISOString() });
});

export default router;