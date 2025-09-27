import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

export const Overview = ({ agent }) => {
  if (!agent) {
    return (
      <motion.div
        key="overview"
        className="max-w-3xl mx-auto md:mt-20"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ delay: 0.5 }}
      >
        <div className="rounded-xl p-6 flex flex-col gap-8 leading-relaxed text-center max-w-xl">
          <p className="text-muted-foreground">
            Start a conversation to get started.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      key="overview"
      className="max-w-3xl mx-auto md:mt-20"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ delay: 0.5 }}
    >
      <div className="rounded-xl p-6 flex flex-col gap-6 leading-relaxed text-center max-w-xl">
        <div className="flex flex-row justify-center gap-4 items-center">
          <span className="text-4xl">{agent.icon}</span>
        </div>
        
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold">{agent.name}</h2>
          <p className="text-muted-foreground">
            {agent.description}
          </p>
        </div>

        {agent.features && agent.features.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {agent.features.map((feature, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {feature}
              </Badge>
            ))}
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          Start typing to begin your conversation with {agent.name}.
        </p>
      </div>
    </motion.div>
  );
};
