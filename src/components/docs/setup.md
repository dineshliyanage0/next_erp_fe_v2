# Setup DLAD-SHADCN

This guide explains how to configure the safelist for Tailwind CSS to ensure all necessary classes for dynamically generated styles are preserved.

---

## 1. Configuring Safelists

To include all dynamically generated background, border, and text colors, follow these steps:

1. Open your `tailwind.config.ts` file.
2. Add the following `safelist` configuration:

```typescript
safelist: [
  {
    // Safelist for background colors
    pattern: /bg-(red|blue|green|yellow|pink|purple|gray|indigo|teal|cyan|amber|lime|orange|rose)-(50|100|200|300|400|500|600|700|800|900)/,
  },
  {
    // Safelist for border colors
    pattern: /border-(red|blue|green|yellow|pink|purple|gray|indigo|teal|cyan|amber|lime|orange|rose)-(50|100|200|300|400|500|600|700|800|900)/,
  },
  {
    // Safelist for text colors
    pattern: /text-(red|blue|green|yellow|pink|purple|gray|indigo|teal|cyan|amber|lime|orange|rose)-(50|100|200|300|400|500|600|700|800|900)/,
  },
],
