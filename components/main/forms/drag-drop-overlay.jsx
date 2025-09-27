"use client";

import { Upload } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const DragDropOverlay = ({ isDragging }) => {
  return (
    <AnimatePresence>
      {isDragging && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-50 flex items-center justify-center rounded-2xl bg-background/95 backdrop-blur-sm border-2 border-dashed border-primary pointer-events-none"
        >
          <div className="flex flex-col items-center gap-2">
            <motion.div
              initial={{ scale: 0.8, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ 
                type: "spring", 
                stiffness: 300, 
                damping: 20,
                delay: 0.1 
              }}
            >
              <Upload className="h-8 w-8 text-primary" />
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-sm font-medium text-foreground"
            >
              Drop files here
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-xs text-muted-foreground"
            >
              Images and PDFs supported
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};