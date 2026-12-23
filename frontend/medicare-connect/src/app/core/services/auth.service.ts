import { Injectable, inject } from "@angular/core";

import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "@angular/fire/auth";

import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private auth = inject(Auth);
  private http = inject(HttpClient);

  private apiUrl = "http://localhost:5000/api/users";

  // REGISTER USER
  async register(name: string, email: string, password: string, phone: string) {
    const credential = await createUserWithEmailAndPassword(
      this.auth,
      email,
      password,
    );

    await updateProfile(credential.user, {
      displayName: name,
    });

    const token = await credential.user.getIdToken();

    return await firstValueFrom(
      this.http.post(
        `${this.apiUrl}/register`,
        {
          name,
          phone,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      ),
    );
  }

  // LOGIN USER
  async login(email: string, password: string) {
    return await signInWithEmailAndPassword(this.auth, email, password);
  }

// GET LOGGED-IN USER PROFILE
async getProfile() {
  // Wait until Firebase restores the authentication session
  await this.auth.authStateReady();

  const currentUser = this.auth.currentUser;

  if (!currentUser) {
    throw new Error("User is not logged in.");
  }

  const token = await currentUser.getIdToken();

  return await firstValueFrom(
    this.http.get(`${this.apiUrl}/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
}

  // LOGOUT USER
  async logout() {
    await signOut(this.auth);
  }

  isLoggedIn(): boolean {
    return this.auth.currentUser !== null;
  }
  // GET FIREBASE TOKEN
  async getFirebaseToken() {
    const user = this.auth.currentUser;

    if (!user) {
      throw new Error("Please login first.");
    }

    return await user.getIdToken();
  }
}
