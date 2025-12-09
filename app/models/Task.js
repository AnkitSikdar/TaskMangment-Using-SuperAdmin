import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, trim: true, maxlength: 5000 },
  priority: { type: String, required: true }, // "High" | "Medium" | "Low" (no enum per request)
  status: { type: String, default: 'Pending' }, // "Pending" | "In Progress" | "Completed"
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dueDate: { type: Date, required: true },
}, { timestamps: true });

export default mongoose.model('Task', taskSchema);
