import { z } from "zod";

const MAX_IMAGE_VALUE_LENGTH = 7_000_000;
const imageDataUrl = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;

export const imageValueSchema = z.union([
  z.string().url(),
  z.string().regex(imageDataUrl, "Image must be a valid data URL."),
]).refine((value) => value.length <= MAX_IMAGE_VALUE_LENGTH, "Image is too large.").nullable().optional();
