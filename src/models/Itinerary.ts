import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IActivity {
  time: string;
  description: string;
  location: string;
}

export interface IItinerary extends Document {
  userId: Types.ObjectId;
  title: string;
  destination: string;
  startDate: Date;
  endDate: Date;
  activities: IActivity[];
  shareableId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    time: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true }
  },
  { _id: false }
);

const itinerarySchema = new Schema<IItinerary>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    destination: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    activities: {
      type: [activitySchema],
      default: []
    },
    shareableId: {
      type: String,
      unique: true,
      sparse: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Additional compound index for queries by user and creation time
itinerarySchema.index({ userId: 1, createdAt: -1 });

export const ItineraryModel = mongoose.model<IItinerary>('Itinerary', itinerarySchema);


