import './global.css';

export const metadata = {
  title: 'PackPlanner - Smart Travel Packing Lists',
  description: 'Generate personalized packing checklists based on your destination, travel dates, and weather conditions.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
