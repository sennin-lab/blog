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

// Added in v3.7: core controls and layout
export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from './components/Button';
export { TextField, type TextFieldProps } from './components/TextField';
export { Modal, type ModalProps, type ModalSize } from './components/Modal';
export { Tabs, type TabItem, type TabsProps } from './components/Tabs';
export { Accordion, type AccordionItem, type AccordionProps } from './components/Accordion';
export { Tooltip, type TooltipProps, type TooltipPlacement } from './components/Tooltip';
export { Table, type TableColumn, type TableProps, type SortDir, type CellValue } from './components/Table';

// Added in v3.8: chat site
export { ConversationList, type ConversationItem, type ConversationListProps } from './components/ConversationList';
export { MessageList, type MessageListProps } from './components/MessageList';
export { SuggestionChips, type SuggestionItem, type SuggestionChipsProps } from './components/SuggestionChips';
export { AttachmentChip, formatBytes, type AttachmentChipProps, type AttachmentStatus } from './components/AttachmentChip';
export { ModelSelector, type ModelOption, type ModelSelectorProps } from './components/ModelSelector';
export { TermsModal, type TermsModalProps } from './components/TermsModal';
export { ArticleReader, type ArticleReaderProps, type ArticleSection } from './components/ArticleReader';

// Added in v3.9: notifications
export { NotificationCenter, type NotificationItem, type NotificationKind, type NotificationCenterProps } from './components/NotificationCenter';

// Added in v3.10: app and checkout
export { Sidebar, type SidebarItem, type SidebarSection, type SidebarProps } from './components/Sidebar';
export { OrderSummary, formatYen, type OrderLine, type OrderSummaryProps } from './components/OrderSummary';
export { PaymentMethodPicker, type PaymentMethod, type PaymentMethodPickerProps } from './components/PaymentMethodPicker';
export { CardInput, validateCard, luhnValid, type CardValue, type CardErrors, type CardInputProps } from './components/CardInput';
export { Checkbox, CheckboxGroup, type CheckboxProps, type CheckboxGroupProps, type CheckboxGroupOption } from './components/Checkbox';
export { OtpInput, type OtpInputProps } from './components/OtpInput';
export { SearchBar, type SearchBarProps, type SearchSuggestion } from './components/SearchBar';
