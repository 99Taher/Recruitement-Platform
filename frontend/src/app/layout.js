import { AuthProvider } from '../context/AuthContext';
import './globals.css';

export const metadata = {
  title: "AuraHire — AI Recruitment Platform",
  description: "Next-gen AI platform with CV parsing, keyword matching, and automated interviews.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
