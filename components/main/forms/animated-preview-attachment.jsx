"use client";

import { motion } from "framer-motion";
import { PreviewAttachment } from "./preview-attachment";

export const AnimatedPreviewAttachment = ({ attachment, onRemove, isUploading, index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 20 }}
      transition={{ 
        duration: 0.2,
        delay: index * 0.05,
        type: "spring",
        stiffness: 300,
        damping: 25
      }}
    >
      <PreviewAttachment
        attachment={attachment}
        onRemove={onRemove}
        isUploading={isUploading}
      />
    </motion.div>
  );
};