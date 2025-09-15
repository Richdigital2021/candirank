import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import applicantRoutes from './routes/applicantRoutes.js';

const app = express();

// Enable CORS
app.use(cors());
app.use(express.json());
app.use('/api/applicants', applicantRoutes);

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/candirank', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});