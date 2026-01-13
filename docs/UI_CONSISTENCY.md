# UI Consistency Guide

## Design System Overview

This document outlines the consistent UI patterns and components used throughout the MirrorMind application.

## Core Design Principles

1. **Consistency**: All similar elements should look and behave the same way
2. **Spacing**: Use standardized spacing scale (4px base unit)
3. **Typography**: Consistent font sizes, weights, and line heights
4. **Colors**: Use luxury color palette consistently
5. **Borders**: Standardized border radius (xl = 12px, 2xl = 16px)
6. **Shadows**: Consistent shadow system for depth

## Component Standards

### Buttons

**Standard Sizes:**
- Small: `px-5 py-2.5 text-sm`
- Medium: `px-7 py-3.5 text-base` (default)
- Large: `px-9 py-4 text-lg`

**Border Radius:** `rounded-xl` (12px)

**Variants:**
- Primary: Gradient background with white text
- Secondary: White background with border
- Outline: Transparent with colored border
- Ghost: Transparent with hover background

**Example:**
```tsx
<Button variant="primary" size="md">Click Me</Button>
```

### Cards

**Standard Padding:**
- Small: `p-5`
- Medium: `p-7` (default)
- Large: `p-9`
- Extra Large: `p-12`

**Border Radius:** `rounded-2xl` (16px)

**Shadows:**
- Default: `shadow-medium`
- Luxury: `shadow-luxury-lg`

**Variants:**
- Default: White background with backdrop blur
- Luxury: Glass morphism effect

**Example:**
```tsx
<Card padding="md" variant="default" hover>
  Content here
</Card>
```

### Form Inputs

**Standard Styling:**
- Padding: `px-4 py-3`
- Border Radius: `rounded-xl` (12px)
- Border: `border-luxury-300`
- Focus: `focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500`

**Example:**
```tsx
<Input
  label="Email"
  type="email"
  placeholder="your@email.com"
  variant="default"
/>
```

### Typography

**Headings:**
- H1: `text-4xl md:text-5xl lg:text-6xl font-display font-bold text-luxury-900 tracking-tight`
- H2: `text-3xl md:text-4xl lg:text-5xl font-display font-bold text-luxury-900 tracking-tight`
- H3: `text-2xl md:text-3xl font-display font-bold text-luxury-900 tracking-tight`
- H4: `text-xl md:text-2xl font-display font-semibold text-luxury-900 tracking-tight`

**Body Text:**
- Body: `text-base text-luxury-700`
- Small: `text-sm text-luxury-600`
- Description: `text-lg text-luxury-600 font-light`

### Spacing

**Gap Scale:**
- xs: `gap-2` (8px)
- sm: `gap-4` (16px)
- md: `gap-6` (24px) - Default
- lg: `gap-8` (32px)
- xl: `gap-12` (48px)

**Container Padding:**
- Standard: `px-4 md:px-6`
- Section: `py-12 md:py-16 lg:py-20`

### Border Radius

- Small: `rounded-lg` (8px) - Use sparingly
- Medium: `rounded-xl` (12px) - **Default for buttons and inputs**
- Large: `rounded-2xl` (16px) - **Default for cards**
- Full: `rounded-full` - For badges and avatars

### Shadows

- Small/Medium: `shadow-medium` - Default for cards
- Large: `shadow-luxury-lg` - For elevated cards
- Extra Large: `shadow-large` - For modals and overlays

### Colors

**Text Colors:**
- Primary: `text-luxury-900` - Headings
- Secondary: `text-luxury-700` - Body text
- Tertiary: `text-luxury-600` - Descriptions
- Muted: `text-luxury-500` - Helper text

**Background Colors:**
- White: `bg-white/90 backdrop-blur-md` - Cards
- Luxury: `bg-luxury-50` - Subtle backgrounds
- Primary: `gradient-primary` - Buttons

**Border Colors:**
- Default: `border-luxury-200`
- Focus: `border-primary-500`
- Error: `border-red-500`

## Common Patterns

### Page Layout

```tsx
<main className="min-h-screen relative py-12">
  {/* Animated Background */}
  <div className="fixed inset-0 -z-10">
    {/* Background gradients */}
  </div>
  
  <div className="container mx-auto px-4 max-w-7xl relative z-10">
    {/* Content */}
  </div>
</main>
```

### Card Grid

```tsx
<div className="grid md:grid-cols-3 gap-8">
  <Card padding="md" hover>
    {/* Card content */}
  </Card>
</div>
```

### Form Layout

```tsx
<form className="space-y-6">
  <Input label="Field Name" type="text" />
  <Button type="submit" variant="primary" size="md">
    Submit
  </Button>
</form>
```

## Do's and Don'ts

### ✅ Do:
- Use `rounded-xl` for buttons and inputs
- Use `rounded-2xl` for cards
- Use `shadow-medium` for standard cards
- Use `gap-6` or `gap-8` for grid spacing
- Use `px-4 py-3` for input padding
- Use `font-display` for headings
- Use `text-luxury-*` color classes

### ❌ Don't:
- Mix `rounded-lg` and `rounded-xl` arbitrarily
- Use inconsistent padding values
- Use `shadow-lg` or `shadow-xl` (use `shadow-medium` or `shadow-luxury-lg`)
- Use `text-gray-*` or `text-neutral-*` (use `text-luxury-*`)
- Use inline styles for spacing (use Tailwind classes)
- Mix different border radius sizes for similar elements

## Component Usage

Always use the provided UI components from `@/components/ui/`:

- `<Button />` - For all buttons
- `<Card />` - For all card containers
- `<Badge />` - For status indicators
- `<Input />` - For form inputs
- `<Textarea />` - For text areas

## Animation Standards

- Fade in: `animate-fade-in`
- Slide up: `animate-slide-up`
- Scale in: `animate-scale-in`
- Hover lift: `hover-lift smooth-transition`

## Responsive Design

- Mobile first approach
- Breakpoints: `sm:` (640px), `md:` (768px), `lg:` (1024px)
- Use responsive text sizes: `text-3xl md:text-4xl lg:text-5xl`
- Use responsive spacing: `gap-4 md:gap-6 lg:gap-8`


