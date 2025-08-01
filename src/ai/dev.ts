import { config } from 'dotenv';
config();

import '@/ai/flows/extract-and-normalize-data.ts';
import '@/ai/flows/classify-document-type.ts';
import '@/ai/flows/review-assistant.ts';