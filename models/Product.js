import mongoose from "mongoose"

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },

  category: {
    type: String,
    required: true,
    enum: ["id-card", "cup", "t-shirt", "hoodie", "banner", "other"],
  },

  description: {
    type: String,
    required: true,
  },

  basePrice: {
    type: Number,
    required: true,
  },

  /* 🔥 FRONT & BACK IMAGES */
  images: {
    front: {
      type: String, // base64 or URL
      required: true,
    },
    back: {
      type: String, // base64 or URL
      required: false,
    },
  },

  customizationOptions: {
    allowText: {
      type: Boolean,
      default: true,
    },
    allowImage: {
      type: Boolean,
      default: true,
    },
    allowColor: {
      type: Boolean,
      default: false,
    },
    sizes: [
      {
        name: String,
        priceModifier: {
          type: Number,
          default: 0,
        },
      },
    ],
    colors: [
      {
        name: String,
        hexCode: String,
        priceModifier: {
          type: Number,
          default: 0,
        },
      },
    ],
  },

  stock: {
    type: Number,
    default: 0,
  },

  isActive: {
    type: Boolean,
    default: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.Product ||
  mongoose.model("Product", ProductSchema)
