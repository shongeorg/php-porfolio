package auth

import (
	"crypto/rand"
	"encoding/base64"
	"testing"
)

func TestVerifyScrypt(t *testing.T) {
	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		t.Fatal(err)
	}

	hash, err := FormatScryptForTests("correct horse battery staple", salt, 16384, 8, 1, 64)
	if err != nil {
		t.Fatal(err)
	}

	if !Verify(hash, "correct horse battery staple") {
		t.Fatal("expected scrypt password to verify")
	}
	if Verify(hash, "wrong password") {
		t.Fatal("expected wrong password to fail")
	}
}

func TestVerifyBcrypt(t *testing.T) {
	hash, err := HashPassword("secret")
	if err != nil {
		t.Fatal(err)
	}
	if !Verify(hash, "secret") {
		t.Fatal("expected bcrypt password to verify")
	}
	if Verify(hash, "nope") {
		t.Fatal("expected wrong bcrypt password to fail")
	}
}

func TestVerifyAdonisScryptHash(t *testing.T) {
	hash := "$scrypt$n=16384,r=8,p=1$MDEyMzQ1Njc4OWFiY2RlZg$41uBuEIHgVau41v1q9BTZzisnSi/olB0DbA83e36fiazyRZ0jd6KxG2gkYnGaUTkKUi+sB7iCyUaBLMERbd4eQ"
	if !Verify(hash, "secret") {
		t.Fatal("expected AdonisJS scrypt hash to verify")
	}
	if Verify(hash, "not-secret") {
		t.Fatal("expected wrong password to fail")
	}
}

func TestDecodeBase64(t *testing.T) {
	for _, encoded := range []string{
		base64.RawStdEncoding.EncodeToString([]byte("hello")),
		base64.StdEncoding.EncodeToString([]byte("hello")),
	} {
		if _, err := decodeBase64(encoded); err != nil {
			t.Fatalf("decode %q: %v", encoded, err)
		}
	}
}
