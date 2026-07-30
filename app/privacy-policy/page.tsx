export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
          Privacy Policy
        </h1>
        <div className="prose prose-invert prose-sm max-w-none space-y-6 text-white/80">
          <p className="text-white/60 text-sm">Last updated: July 30, 2026</p>

          <section>
            <h2 className="text-xl font-semibold text-white/90 mb-3">1. Introduction</h2>
            <p>
              PUBG Arena (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) operates the PUBG Arena mobile application and website 
              (prekebi.netlify.app). This Privacy Policy explains how we collect, use, and protect your 
              personal information when you use our services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white/90 mb-3">2. Information We Collect</h2>
            <ul className="list-disc list-inside space-y-2 text-white/70">
              <li><strong className="text-white/90">Account Information:</strong> Email address, username, and profile picture when you register.</li>
              <li><strong className="text-white/90">Game Data:</strong> Team information, match results, tournament participation, and in-app activity.</li>
              <li><strong className="text-white/90">Device Information:</strong> Device type, operating system, and browser type for optimization purposes.</li>
              <li><strong className="text-white/90">Usage Data:</strong> Pages visited, features used, and interaction patterns to improve our service.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white/90 mb-3">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-2 text-white/70">
              <li>To provide and maintain our tournament and scrim organization services.</li>
              <li>To manage your account and team registrations.</li>
              <li>To communicate with you about matches, results, and updates.</li>
              <li>To improve and optimize our application performance.</li>
              <li>To prevent fraud and ensure fair play.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white/90 mb-3">4. Data Storage & Security</h2>
            <p>
              Your data is stored securely on Supabase servers located in the EU (eu-central region). 
              We implement industry-standard security measures including encryption, secure authentication, 
              and access controls to protect your personal information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white/90 mb-3">5. Third-Party Services</h2>
            <p>We use the following third-party services:</p>
            <ul className="list-disc list-inside space-y-2 text-white/70">
              <li><strong className="text-white/90">Supabase:</strong> Authentication and database services.</li>
              <li><strong className="text-white/90">Netlify:</strong> Website hosting and deployment.</li>
              <li><strong className="text-white/90">Vercel Analytics:</strong> Anonymous usage analytics.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white/90 mb-3">6. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc list-inside space-y-2 text-white/70">
              <li>Access your personal data.</li>
              <li>Request correction of inaccurate data.</li>
              <li>Request deletion of your account and associated data.</li>
              <li>Withdraw consent at any time.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white/90 mb-3">7. Children&apos;s Privacy</h2>
            <p>
              Our service is not directed to children under the age of 12. We do not knowingly collect 
              personal information from children under 12.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white/90 mb-3">8. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any changes 
              by posting the new Privacy Policy on this page and updating the &quot;Last updated&quot; date.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white/90 mb-3">9. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us through the 
              in-app support chat or visit our contact page.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
