import { IAuthRepository } from "@/domain/repositories/interfaces";
import { User } from "@/domain/models/user";
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";

export class FirebaseAuthRepository implements IAuthRepository {
  async login(email: string, password: string): Promise<User> {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const u = userCredential.user;
    return {
      uid: u.uid,
      email: u.email,
      displayName: u.displayName,
    };
  }

  async logout(): Promise<void> {
    await signOut(auth);
  }

  async getCurrentUser(): Promise<User | null> {
    return new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, (u) => {
        if (u) {
          resolve({
            uid: u.uid,
            email: u.email,
            displayName: u.displayName,
          });
        } else {
          resolve(null);
        }
        unsubscribe();
      });
    });
  }
}
