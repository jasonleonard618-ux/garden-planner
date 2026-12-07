"use client";

import { downloadSite } from "@/lib/storage";
import { supabase } from "@/lib/supabase";
import { SignIn } from "../../Account";
import { useGarden } from "../context";

/** Save step: name the plan, save it to the browser or account, download it, or open another. */
export function SavePanel() {
  const { profileName, setProfileName, onSave, place, buildProfile, session, cloud, onOpen } = useGarden();
  return (
    <>
      <h1 className="title">Save your plan</h1>
      <p className="lede">Give it a name so you can come back to it.</p>
      <label className="field">
        Name
        <input value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder="Back yard" />
      </label>
      <div className="row">
        <button className="btn primary" onClick={onSave} disabled={!place}>Save</button>
        <button className="btn" onClick={() => { const p = buildProfile(); if (p) downloadSite(p); }} disabled={!place}>Download file</button>
      </div>
      {supabase ? (
        session ? (
          <p className="muted small">Signed in as {session.user.email}. Plans save to your account and this browser. <button className="link" onClick={() => supabase!.auth.signOut()}>Sign out</button></p>
        ) : (
          <SignIn />
        )
      ) : (
        <p className="muted small">Saved in this browser for this test version. Free accounts that sync between phone and computer switch on when the app goes live.</p>
      )}
      {cloud.length > 0 && (
        <section className="saved">
          <h2>Your plans</h2>
          <ul>
            {cloud.map((p) => (
              <li key={p.id}>
                <button className="link strong" onClick={() => onOpen(p)}>{p.name}</button>
                <span className="muted small">{new Date(p.savedAt).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
