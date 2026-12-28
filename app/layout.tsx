import { LanguageProvider } from './language'
import './font.css'
import './style.css'

export const metadata = { title: 'Aymen Jebrane | Full-Stack Developer' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><LanguageProvider>{children}</LanguageProvider></body></html>
}
