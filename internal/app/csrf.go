package app

import (
	"crypto/subtle"
	"net/http"
)

const csrfFormField = "csrf_token"
const csrfHeader = "X-CSRF-Token"

func isUnsafeMethod(method string) bool {
	switch method {
	case http.MethodPost, http.MethodPut, http.MethodPatch, http.MethodDelete:
		return true
	default:
		return false
	}
}

func (s *Server) csrfMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !isUnsafeMethod(r.Method) {
			next.ServeHTTP(w, r)
			return
		}

		if err := r.ParseForm(); err != nil {
			http.Error(w, "Невірний запит", http.StatusBadRequest)
			return
		}

		token := r.PostFormValue(csrfFormField)
		if token == "" {
			token = r.Header.Get(csrfHeader)
		}

		session := sessionFrom(r.Context())
		if session == nil || !constantTimeEqual(session.CsrfToken, token) {
			http.Error(w, "Невалідний CSRF-токен. Оновіть сторінку.", http.StatusForbidden)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func constantTimeEqual(a, b string) bool {
	if len(a) != len(b) {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(a), []byte(b)) == 1
}
