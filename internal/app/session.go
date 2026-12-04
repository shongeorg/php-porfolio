package app

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"net/http"
	"time"

	"portfolio/internal/db"
)

const sessionCookieName = "portfolio_session"

type sessionContextKey struct{}

func withSession(ctx context.Context, session *db.Session) context.Context {
	return context.WithValue(ctx, sessionContextKey{}, session)
}

func sessionFrom(ctx context.Context) *db.Session {
	if session, ok := ctx.Value(sessionContextKey{}).(*db.Session); ok {
		return session
	}
	return nil
}

func randomToken() (string, error) {
	buffer := make([]byte, 32)
	if _, err := rand.Read(buffer); err != nil {
		return "", err
	}
	return hex.EncodeToString(buffer), nil
}

func (s *Server) sessionMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx := r.Context()
		now := time.Now().Unix()
		maxAge := int(s.cfg.SessionAge.Seconds())

		var session *db.Session
		if cookie, err := r.Cookie(sessionCookieName); err == nil && cookie.Value != "" {
			if loaded, err := s.q.GetSession(ctx, cookie.Value); err == nil {
				if loaded.ExpiresAt >= now {
					session = &loaded
				} else {
					_ = s.q.DeleteSession(ctx, loaded.ID)
				}
			}
		}

		if session == nil {
			id, err := randomToken()
			if err != nil {
				http.Error(w, "internal server error", http.StatusInternalServerError)
				return
			}
			csrf, err := randomToken()
			if err != nil {
				http.Error(w, "internal server error", http.StatusInternalServerError)
				return
			}
			created := db.Session{
				ID:        id,
				CsrfToken: csrf,
				CreatedAt: now,
				ExpiresAt: now + int64(maxAge),
			}
			if err := s.q.CreateSession(ctx, db.CreateSessionParams{
				ID:        created.ID,
				CsrfToken: created.CsrfToken,
				CreatedAt: created.CreatedAt,
				ExpiresAt: created.ExpiresAt,
			}); err != nil {
				http.Error(w, "internal server error", http.StatusInternalServerError)
				return
			}
			session = &created
		} else {
			_ = s.q.TouchSession(ctx, db.TouchSessionParams{ID: session.ID, ExpiresAt: now + int64(maxAge)})
			session.ExpiresAt = now + int64(maxAge)
		}

		http.SetCookie(w, &http.Cookie{
			Name:     sessionCookieName,
			Value:    session.ID,
			Path:     "/",
			MaxAge:   maxAge,
			HttpOnly: true,
			SameSite: http.SameSiteLaxMode,
			Secure:   s.cfg.SecureCookie,
		})

		next.ServeHTTP(w, r.WithContext(withSession(ctx, session)))
	})
}

func (s *Server) setSessionAdmin(ctx context.Context, adminID sql.NullInt64) {
	session := sessionFrom(ctx)
	if session == nil {
		return
	}
	if err := s.q.SetSessionAdmin(ctx, db.SetSessionAdminParams{AdminID: adminID, ID: session.ID}); err == nil {
		session.AdminID = adminID
	}
}

func (s *Server) setFlash(ctx context.Context, notice, errMsg string) {
	session := sessionFrom(ctx)
	if session == nil {
		return
	}
	if err := s.q.SetSessionFlash(ctx, db.SetSessionFlashParams{
		FlashNotice: notice,
		FlashError:  errMsg,
		ID:          session.ID,
	}); err == nil {
		session.FlashNotice = notice
		session.FlashError = errMsg
	}
}

func (s *Server) clearFlash(ctx context.Context) (notice, errMsg string) {
	session := sessionFrom(ctx)
	if session == nil {
		return "", ""
	}
	notice = session.FlashNotice
	errMsg = session.FlashError
	if notice != "" || errMsg != "" {
		_ = s.q.ClearSessionFlash(ctx, session.ID)
		session.FlashNotice = ""
		session.FlashError = ""
	}
	return notice, errMsg
}
