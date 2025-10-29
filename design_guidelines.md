# Design Guidelines: OpenAI Assistants Chat Widget

## Design Approach

**Selected Approach:** Design System (Utility-Focused)

**Justification:** This is a productivity tool requiring efficiency, clarity, and minimal distraction. The widget must be lightweight, highly functional, and integrate seamlessly into any website without visual conflict.

**Primary References:** Intercom's widget patterns, Linear's minimalist aesthetic, shadcn/ui component philosophy

**Key Design Principles:**
- Unobtrusive by default, delightful when engaged
- Content-first: messages are the hero
- Seamless integration with any host website
- Performance through simplicity

---

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Background Primary: 0 0% 100% (pure white)
- Background Secondary: 0 0% 98% (subtle gray for message bubbles)
- Text Primary: 0 0% 9% (near black)
- Text Secondary: 0 0% 45% (medium gray)
- Border: 0 0% 90% (light dividers)
- Brand Primary: 217 91% 60% (vibrant blue - assistant messages)
- User Message: 0 0% 96% (light gray bubble)
- Accent Success: 142 71% 45% (typing indicator)

**Dark Mode:**
- Background Primary: 0 0% 9% (deep charcoal)
- Background Secondary: 0 0% 14% (slightly lighter for contrast)
- Text Primary: 0 0% 98% (near white)
- Text Secondary: 0 0% 63% (muted gray)
- Border: 0 0% 20% (subtle dividers)
- Brand Primary: 217 91% 65% (slightly brighter blue for readability)
- User Message: 0 0% 18% (dark gray bubble)
- Accent Success: 142 71% 50% (brighter for dark mode)

### B. Typography

**Font Family:**
- Primary: 'Inter', system-ui, -apple-system, sans-serif (via Google Fonts CDN)
- Monospace: 'JetBrains Mono', monospace (for code blocks in messages)

**Type Scale:**
- Widget Button: text-sm (14px), font-medium
- Chat Header: text-base (16px), font-semibold
- Message Text: text-sm (14px), font-normal, leading-relaxed
- Timestamps: text-xs (12px), font-normal
- Input Field: text-sm (14px), font-normal

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 3, 4, 6, 8, 12, 16
- Consistent padding: p-4 for containers, p-3 for compact areas
- Message spacing: space-y-4 between messages, space-y-2 within message groups
- Icon spacing: gap-2 for icon+text combinations

**Widget Dimensions:**
- Floating Button: w-14 h-14 (56px square) or w-16 h-16 for larger screens
- Chat Panel (Mobile): Full screen with safe-area-inset padding
- Chat Panel (Desktop): w-96 (384px) or max-w-md, h-[600px] max-h-[80vh]
- Panel Position: Fixed bottom-4 right-4, elevated with shadow-2xl

### D. Component Library

**1. Floating Button**
- Circular button with chat icon (Heroicons: ChatBubbleLeftRightIcon)
- Primary brand color background with white icon
- Subtle pulse animation when first loaded (2s duration, fades out)
- Shadow: shadow-lg with hover:shadow-xl transition
- Badge indicator for unread state (absolute positioned, -top-1 -right-1)

**2. Chat Panel Container**
- Rounded corners: rounded-2xl (16px radius)
- Border: border with subtle border color
- Shadow: shadow-2xl for depth
- Backdrop: Optional blur effect if overlaying content
- Mobile: Full screen with rounded-t-3xl (top corners only)

**3. Chat Header**
- Height: h-16
- Flex layout: justify-between items-center
- Left: Assistant avatar (w-8 h-8 rounded-full) + title
- Right: Minimize/close button (Heroicons: XMarkIcon)
- Bottom border: border-b
- Background: Inherits panel background

**4. Message Container**
- Padding: px-4 py-3 or px-6 py-4 for desktop
- User messages: ml-12 (align right), rounded-2xl rounded-br-md
- Assistant messages: mr-12 (align left), rounded-2xl rounded-bl-md
- Max width: max-w-[80%] to prevent edge-to-edge
- Avatar: Absolute positioned for assistant, hidden for user

**5. Message Bubbles**
- User: Background secondary (light gray in light mode)
- Assistant: Brand primary with white text
- Padding: px-4 py-3
- Line height: leading-relaxed for readability
- Code blocks: bg-black/10 dark:bg-white/10, p-2, rounded, font-mono

**6. Input Area**
- Fixed at bottom with border-t
- Height: min-h-[60px] auto-expanding up to max-h-32
- Layout: Flex with textarea and send button
- Textarea: flex-1, resize-none, rounded-xl, px-4 py-3
- Send button: w-10 h-10, rounded-full, brand primary
- Icon: Heroicons PaperAirplaneIcon

**7. Typing Indicator**
- Three animated dots with staggered bounce
- Container: inline-flex gap-1 in assistant message bubble
- Dots: w-2 h-2 rounded-full, accent success color
- Animation: Gentle bounce with 0.6s duration, 0.2s delay between dots

**8. Status Indicators**
- Connection status: Subtle text-xs in header (optional)
- Message status: Single check (sent), double check (received)
- Error state: Subtle red border on message bubble with retry option
- Loading state: Skeleton pulse animation in message area

**9. Scroll Behavior**
- Messages container: overflow-y-auto, smooth scroll behavior
- Auto-scroll to bottom on new messages
- Scroll shadows at top/bottom when content overflows
- Sticky date separators (optional for long conversations)

### E. Interactions & Animations

**Minimize Animations:**
- Widget open/close: Transform scale from 0.95 to 1, opacity 0 to 100, duration-200
- Message appearance: Slide up with fade-in, duration-300
- Typing indicator: Continuous gentle pulse
- Button states: Subtle scale on active, no complex hover effects
- All transitions: transition-all duration-200 ease-in-out

**No hover effects on buttons over images** - system defaults handle all states

---

## Images

**No hero images required.** This is a minimal widget interface. Only use:
- Assistant Avatar: 32x32px circular icon/logo in chat header and beside assistant messages
- Company Logo: Optional small logo in header (max 24px height)
- File attachments: Thumbnail previews for uploaded files (max 120px)

All imagery should be lightweight SVG or optimized PNG/WebP with lazy loading.