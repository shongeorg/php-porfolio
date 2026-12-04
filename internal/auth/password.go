package auth

import (
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"fmt"
	"strconv"
	"strings"

	"golang.org/x/crypto/bcrypt"
	"golang.org/x/crypto/scrypt"
)

// Verify checks a password against either the legacy AdonisJS scrypt format
// ($scrypt$n=...,r=...,p=...$salt$hash) or a bcrypt hash.
func Verify(encoded, password string) bool {
	switch {
	case strings.HasPrefix(encoded, "$scrypt$"):
		return verifyScrypt(encoded, password)
	case strings.HasPrefix(encoded, "$2a$"), strings.HasPrefix(encoded, "$2b$"), strings.HasPrefix(encoded, "$2y$"):
		return bcrypt.CompareHashAndPassword([]byte(encoded), []byte(password)) == nil
	default:
		return false
	}
}

func HashPassword(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hash), nil
}

func verifyScrypt(encoded, password string) bool {
	parts := strings.Split(encoded, "$")
	if len(parts) != 5 {
		return false
	}

	params := map[string]int{}
	for _, pair := range strings.Split(parts[2], ",") {
		key, value, ok := strings.Cut(pair, "=")
		if !ok {
			return false
		}
		number, err := strconv.Atoi(value)
		if err != nil {
			return false
		}
		params[key] = number
	}

	n, r, p := params["n"], params["r"], params["p"]
	if n <= 1 || r <= 0 || p <= 0 {
		return false
	}

	salt, err := decodeBase64(parts[3])
	if err != nil {
		return false
	}
	expected, err := decodeBase64(parts[4])
	if err != nil || len(expected) == 0 {
		return false
	}

	derived, err := scrypt.Key([]byte(password), salt, n, r, p, len(expected))
	if err != nil {
		return false
	}

	return subtle.ConstantTimeCompare(derived, expected) == 1
}

func decodeBase64(value string) ([]byte, error) {
	if decoded, err := base64.RawStdEncoding.DecodeString(value); err == nil {
		return decoded, nil
	}
	decoded, err := base64.StdEncoding.DecodeString(value)
	if err != nil {
		return nil, errors.New("invalid base64 value")
	}
	return decoded, nil
}

func FormatScryptForTests(password string, salt []byte, n, r, p, keyLen int) (string, error) {
	derived, err := scrypt.Key([]byte(password), salt, n, r, p, keyLen)
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("$scrypt$n=%d,r=%d,p=%d$%s$%s", n, r, p,
		base64.RawStdEncoding.EncodeToString(salt),
		base64.RawStdEncoding.EncodeToString(derived)), nil
}
