import { MessageReasoning } from "@/components/main/message-reasoning";
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/reasoning";

export const ReasoningPart = ({ part, props }) => {
  const { isLoading } = props;
  const reasoningText = part.text || "";
  return <MessageReasoning isLoading={isLoading} reasoning={reasoningText} />;
  // return (
  //   <Reasoning
  //     isStreaming={isLoading}
  //     defaultOpen={true}
  //     data-testid="message-reasoning"
  //   >
  //     <ReasoningTrigger />
  //     <ReasoningContent>{reasoningText}</ReasoningContent>
  //   </Reasoning>
  // );
};
