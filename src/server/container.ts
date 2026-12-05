import "server-only";
import { senderProblem } from "@/domain/mail-sender";
import { db } from "./db/driver";
import { fileStore } from "./storage/driver";
import { CatalogRepository } from "./repositories/catalog-repository";
import { ConsultationRepository } from "./repositories/consultation-repository";
import { CourseRepository } from "./repositories/course-repository";
import { EmailCodeRepository } from "./repositories/email-code-repository";
import { EventRepository } from "./repositories/event-repository";
import { FileRepository } from "./repositories/file-repository";
import { LibraryItemRepository } from "./repositories/library-item-repository";
import { NoticeRepository } from "./repositories/notice-repository";
import { PrayerRepository } from "./repositories/prayer-repository";
import { LoginLinkRepository } from "./repositories/login-link-repository";
import { MessageRepository } from "./repositories/message-repository";
import { PasswordResetRepository } from "./repositories/password-reset-repository";
import { SavedLessonRepository } from "./repositories/saved-lesson-repository";
import { SefariaClient } from "./repositories/sefaria-client";
import { SessionRepository } from "./repositories/session-repository";
import { StudyRepository } from "./repositories/study-repository";
import { TranslationRepository } from "./repositories/translation-repository";
import { UserRepository } from "./repositories/user-repository";
import { AccountService } from "./services/account-service";
import { AuthService } from "./services/auth-service";
import { FileService } from "./services/file-service";
import { LessonService } from "./services/lesson-service";
import { LoginLinkService } from "./services/login-link-service";
import { LibraryService } from "./services/library-service";
import { ConsoleMailer, type Mailer, ResendMailer, UnconfiguredMailer } from "./services/mailer";
import { MemberSignupService } from "./services/member-signup-service";
import { PasswordHasher } from "./services/password-hasher";
import { PasswordResetService } from "./services/password-reset-service";
import { RateLimiter } from "./services/rate-limiter";
import { StudyLibraryService } from "./services/study-library-service";
import { StudyService } from "./services/study-service";

function createMailer(): Mailer {
  const { RESEND_API_KEY: key, MAIL_FROM: from } = process.env;
  const production = process.env.NODE_ENV === "production";
  if (key && from) {
    const problem = senderProblem(from);
    if (problem && production) return new UnconfiguredMailer(problem);
    if (problem) console.warn(`[e-mail] ${problem}`);
    return new ResendMailer(key, from);
  }
  return production ? new UnconfiguredMailer() : new ConsoleMailer();
}

/** Ponto único de composição das dependências do servidor. */
export const userRepository = new UserRepository(db);
const passwordHasher = new PasswordHasher();
export const messageRepository = new MessageRepository(db);
export const savedLessonRepository = new SavedLessonRepository(db);
const sessionRepository = new SessionRepository(db);
const mailer = createMailer();
const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
export const authService = new AuthService(userRepository, sessionRepository, passwordHasher);
export const memberSignupService = new MemberSignupService(userRepository, new EmailCodeRepository(db), passwordHasher, mailer, siteUrl);
export const loginLinkService = new LoginLinkService(userRepository, new LoginLinkRepository(db), mailer, siteUrl);
export const passwordResetService = new PasswordResetService(userRepository, new PasswordResetRepository(db), sessionRepository, passwordHasher, mailer, siteUrl);
export const lessonService = new LessonService(new CatalogRepository());
export const rateLimiter = new RateLimiter(db);
export const accountService = new AccountService(userRepository, sessionRepository, savedLessonRepository, messageRepository, passwordHasher);
export const fileService = new FileService(new FileRepository(db), fileStore);
export const studyRepository = new StudyRepository(db);
export const studyService = new StudyService(studyRepository, fileService);
export const studyLibrary = new StudyLibraryService(new LibraryItemRepository(db), fileService);
export const eventRepository = new EventRepository(db);
export const consultationRepository = new ConsultationRepository(db);
export const noticeRepository = new NoticeRepository(db);
/** Situação do envio de e-mail, para a página Config da administração (sem expor chaves). */
export const mailerStatus = {
  ready: mailer instanceof ResendMailer,
  sender: process.env.MAIL_FROM ?? "",
  problem: process.env.MAIL_FROM ? senderProblem(process.env.MAIL_FROM) : null,
};
export const courseRepository = new CourseRepository(db);
export const prayerRepository = new PrayerRepository(db);
export const libraryService = new LibraryService(new SefariaClient(), new TranslationRepository());
export { calendarService } from "./services/hebrew-calendar-service";
