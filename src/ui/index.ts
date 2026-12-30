import './ui.css';

// General purpose
export { TagInput, type TagInputProps } from './components/TagInput';
export { Timeline, type TimelineEntry, type TimelineProps } from './components/Timeline';
export { Calendar, type CalendarProps } from './components/Calendar';
export { Carousel, type Slide, type CarouselProps } from './components/Carousel';
export { CommandPalette, type Command, type CommandPaletteProps } from './components/CommandPalette';
export { Switch, type SwitchProps } from './components/Switch';
export { Segmented, type SegmentedProps } from './components/Segmented';
export { Pagination, type PaginationProps } from './components/Pagination';
export { ToastProvider, useToast, type ToastKind, type ToastPosition, type ToastProviderProps } from './components/Toast';
export { Dropdown, type DropdownItem, type DropdownProps } from './components/Dropdown';
export { Article, type ArticleProps } from './components/Article';
export { Rating, type RatingProps } from './components/Rating';
export { AvatarGroup, type AvatarItem, type AvatarGroupProps } from './components/AvatarGroup';
export { Stepper, type StepperProps } from './components/Stepper';

// Chat and AI
export { ChatBubble, type ChatBubbleProps } from './components/ChatBubble';
export { ChatComposer, type ChatComposerProps } from './components/ChatComposer';
export { AiThinking, type AiThinkingProps } from './components/AiThinking';

// Added in v3.6: general purpose and chat utilities
export { ColorSwatches, type ColorSwatchesProps } from './components/ColorSwatches';
export { SidePanel, type SidePanelProps } from './components/SidePanel';
export { EmptyState, type EmptyStateProps } from './components/EmptyState';
export { CodeBlock, type CodeBlockProps } from './components/CodeBlock';
export { MessageActions, type MessageAction, type MessageActionsProps } from './components/MessageActions';
