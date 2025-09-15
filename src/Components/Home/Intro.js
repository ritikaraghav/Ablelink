import React from "react";

function Intro() {
  return (
    <section id="intro">
      <div className="container">
        <div className="row my-5">
          <div
            className="col-md-12 d-flex justify-content-center align-items-center"
            style={{ flexDirection: "column" }}
          >
            <div className="h2 section-heading">We've what you need!</div>
              <div className="col-lg-4 divider my-2" />
              <div className="text-center normal-text">
  HearMeOut is a comprehensive and aesthetic Indian Sign Language (ISL) toolkit — 
  designed not just for communication, but for true connection.<br /><br />
  With a minimalist yet powerful interface, it bridges the gap between silence 
  and understanding. From real-time translation and intelligent avatars to sign 
  language learning and inclusive chatrooms, we've packed everything you need in one place.<br /><br />
  No typing-only limits. No need to know sign language. No one left unheard.<br /><br />
  Dive into our diverse set of features and let us know how it empowers you!
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Intro;
