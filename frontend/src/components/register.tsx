import { useState, type FormEvent, type ReactNode } from 'react';
import { AuthLayout, PasswordField, type RegistrationRole } from './AuthShared';
import { createDemoAccount, readDemoState } from '../data/demoStore';
import {
  IconAddHome,
  IconBadge,
  IconClipboardCheck,
  IconCompass,
  IconEye,
  IconHomeWork,
  IconHourglass,
  IconRoute,
  IconSearch,
  IconShieldCheck,
  IconUserCheck,
} from './Icons';

type RoleStep = {
  image: string;
  imageAlt: string;
  icon: ReactNode;
  title: string;
  description: string;
};

type RoleConfig = {
  image: string;
  imageAlt: string;
  eyebrowIcon: ReactNode;
  eyebrow: string;
  headline: string;
  summary: string;
  formTitle: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  phonePlaceholder: string;
  nextTitleId: string;
  formTitleId: string;
  steps: RoleStep[];
};

const roleConfigs: Record<RegistrationRole, RoleConfig> = {
  tenant: {
    image: '/images/onboarding-tenant.webp',
    imageAlt: 'Smiling Nigerian home seeker in a bright modern apartment',
    eyebrowIcon: <IconSearch size={18} />,
    eyebrow: 'For home seekers',
    headline: 'Create your tenant account',
    summary: 'Save homes, track viewing requests, and compare clear listing details across rentals and shortlets.',
    formTitle: 'Your tenant details',
    namePlaceholder: 'e.g. Chidinma Okafor',
    emailPlaceholder: 'chidinma@example.com',
    phonePlaceholder: '+234 809 000 0000',
    nextTitleId: 'tenant-next-title',
    formTitleId: 'tenant-form-title',
    steps: [
      {
        image: '/images/onboarding-step-1.webp',
        imageAlt: 'Smartphone and keys for exploring homes',
        icon: <IconCompass size={16} />,
        title: 'Step 1 · Explore homes',
        description: 'Filter rentals and shortlets by state and budget.',
      },
      {
        image: '/images/onboarding-step-2.webp',
        imageAlt: 'Reviewing property status and checklist',
        icon: <IconShieldCheck size={16} />,
        title: 'Step 2 · Read status clearly',
        description: 'See who represents a property and what is checked.',
      },
      {
        image: '/images/onboarding-step-3.webp',
        imageAlt: 'Sunlit apartment ready for an in-person inspection',
        icon: <IconEye size={16} />,
        title: 'Step 3 · Inspect in person',
        description: 'Never pay inspection fees or deposits off-platform.',
      },
    ],
  },
  agent: {
    image: '/images/onboarding-agent.webp',
    imageAlt: 'Nigerian real estate agent holding a tablet in a bright apartment',
    eyebrowIcon: <IconBadge size={18} />,
    eyebrow: 'For property professionals',
    headline: 'Join DwellSafe as an agent',
    summary: 'Share your operating areas and onboarding route so renters understand who represents each property.',
    formTitle: 'Your agent details',
    namePlaceholder: 'e.g. Tunde Bakare',
    emailPlaceholder: 'tunde@agency.ng',
    phonePlaceholder: '+234 802 000 0000',
    nextTitleId: 'agent-next-title',
    formTitleId: 'agent-form-title',
    steps: [
      {
        image: '/images/onboarding-step-1.webp',
        imageAlt: 'Smartphone and keys for completing agent profile',
        icon: <IconUserCheck size={16} />,
        title: 'Step 1 · Complete your profile',
        description: 'List your agency and operating neighborhoods.',
      },
      {
        image: '/images/onboarding-step-2.webp',
        imageAlt: 'Reviewing representation documents',
        icon: <IconClipboardCheck size={16} />,
        title: 'Step 2 · Prepare representation',
        description: 'Provide identity and landlord authorization when requested.',
      },
      {
        image: '/images/onboarding-step-3.webp',
        imageAlt: 'Apartment living room awaiting review',
        icon: <IconHourglass size={16} />,
        title: 'Step 3 · Wait for review',
        description: 'Account creation alone does not grant a verified badge.',
      },
    ],
  },
  landlord: {
    image: '/images/onboarding-landlord.webp',
    imageAlt: 'Nigerian landlord holding apartment keys in a sunlit living room',
    eyebrowIcon: <IconHomeWork size={18} />,
    eyebrow: 'For property owners',
    headline: 'Create your landlord account',
    summary: 'Set up an accountable profile before you list rental homes or invite agents to represent your properties.',
    formTitle: 'Your landlord details',
    namePlaceholder: 'e.g. Adebayo Ogunleye',
    emailPlaceholder: 'adebayo@example.com',
    phonePlaceholder: '+234 803 000 0000',
    nextTitleId: 'landlord-next-title',
    formTitleId: 'landlord-form-title',
    steps: [
      {
        image: '/images/onboarding-step-1.webp',
        imageAlt: 'House keys and smartphone for adding a property',
        icon: <IconAddHome size={16} />,
        title: 'Step 1 · Add your property',
        description: 'Share rent, location, and room photos.',
      },
      {
        image: '/images/onboarding-step-2.webp',
        imageAlt: 'Reviewing property authorization checklist',
        icon: <IconUserCheck size={16} />,
        title: 'Step 2 · Confirm authorization',
        description: 'Approve or decline agents representing your unit.',
      },
      {
        image: '/images/onboarding-step-3.webp',
        imageAlt: 'Sunlit apartment prepared for checks',
        icon: <IconClipboardCheck size={16} />,
        title: 'Step 3 · Wait for checks',
        description: 'Account creation alone does not grant a verified badge.',
      },
    ],
  },
};

export function RegisterPage({ role }: { role: RegistrationRole }) {
  const isLandlord = role === 'landlord';
  const isAgent = role === 'agent';
  const config = roleConfigs[role];
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [submitMessage, setSubmitMessage] = useState('');
  const [onboardingMethod, setOnboardingMethod] = useState<'self' | 'landlord'>('self');
  const landlords = isAgent
    ? readDemoState().accounts.filter((account) => account.role === 'landlord')
    : [];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitMessage('');
    setPasswordError('');
    setConfirmError('');
    const form = event.currentTarget;
    if (!/(?=.*[A-Za-z])(?=.*[0-9]).{10,}/.test(password)) {
      setPasswordError('Choose a password with at least 10 characters, including a letter and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setConfirmError('The passwords do not match.');
      return;
    }
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    const verifyingLandlordId = String(formData.get('verifyingLandlordId') ?? '') || null;
    if (isAgent && onboardingMethod === 'landlord' && !verifyingLandlordId) {
      setSubmitMessage('Choose a landlord in this browser to verify your agent onboarding, or select self-onboarding.');
      return;
    }
    try {
      createDemoAccount({
        role,
        name: String(formData.get('name') ?? '').trim(),
        email: String(formData.get('email') ?? '').trim(),
        phone: String(formData.get('phone') ?? '').trim(),
        agentOnboardingMethod: isAgent ? onboardingMethod : null,
        agentOnboardingStatus: isAgent ? 'pending' : null,
        verifyingLandlordId: isAgent && onboardingMethod === 'landlord' ? verifyingLandlordId : null,
      });
      window.location.assign(role === 'tenant' ? '/tenant/dashboard' : `/${role}/dashboard`);
    } catch (error) {
      setSubmitMessage(error instanceof Error ? error.message : 'Could not save the demo account in this browser.');
    }
  };

  return (
    <AuthLayout variant="onboarding">
      <main className="ds-onboarding-main">
        {/* Left Rail: Role Banner & What Happens Next */}
        <div className="ds-onboarding-rail">
          <section className="ds-role-banner">
            <div className="ds-role-media">
              <img src={config.image} alt={config.imageAlt} />
              <div className="ds-role-media-scrim" aria-hidden="true" />
            </div>
            <div className="ds-role-banner-copy">
              <div className="ds-eyebrow-mint">
                {config.eyebrowIcon}
                <span>{config.eyebrow}</span>
              </div>
              <h1>{config.headline}</h1>
              <p>{config.summary}</p>
            </div>
          </section>

          <section className="ds-steps-card" aria-labelledby={config.nextTitleId}>
            <div className="ds-steps-head">
              <IconRoute size={20} />
              <h2 id={config.nextTitleId}>What happens next</h2>
            </div>
            <ol className="ds-steps-list">
              {config.steps.map((step) => (
                <li className="ds-step-item" key={step.title}>
                  <img src={step.image} alt={step.imageAlt} loading="lazy" />
                  <div className="ds-step-item-body">
                    <div className="ds-step-label">
                      {step.icon}
                      <span>{step.title}</span>
                    </div>
                    <p>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Right Column: Registration Form */}
        <div className="ds-onboarding-form-col">
          <section className="ds-form-card" aria-labelledby={config.formTitleId}>
            <div className="ds-form-head">
              <h2 id={config.formTitleId}>{config.formTitle}</h2>
              <p>Demo profile saved in this browser only. Do not enter real personal info.</p>
            </div>

            <form className="ds-form" onSubmit={handleSubmit} noValidate>
              <label className="ds-field">
                <span className="ds-field-label">Full name *</span>
                <input
                  className="ds-input"
                  id="full-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={config.namePlaceholder}
                  required
                  minLength={2}
                />
              </label>

              <div className="ds-field-grid-responsive">
                <label className="ds-field">
                  <span className="ds-field-label">Email address *</span>
                  <input
                    className="ds-input"
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder={config.emailPlaceholder}
                    required
                  />
                </label>

                <label className="ds-field">
                  <span className="ds-field-label">Phone number *</span>
                  <input
                    className="ds-input"
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder={config.phonePlaceholder}
                    required
                  />
                </label>
              </div>

              {isLandlord ? (
                <label className="ds-field">
                  <span className="ds-field-label">Preferred contact method</span>
                  <select className="ds-select" id="contact-method" name="contactMethod" defaultValue="email">
                    <option value="email">Email</option>
                    <option value="phone">Phone call</option>
                    <option value="sms">SMS</option>
                  </select>
                </label>
              ) : isAgent ? (
                <>
                  <div className="ds-field-grid-responsive">
                    <label className="ds-field">
                      <span className="ds-field-label">Agency name (Optional)</span>
                      <input
                        className="ds-input"
                        id="agency-name"
                        name="agencyName"
                        type="text"
                        autoComplete="organization"
                        placeholder="e.g. Mainland Homes Ltd"
                      />
                    </label>

                    <label className="ds-field">
                      <span className="ds-field-label">Primary areas of operation *</span>
                      <input
                        className="ds-input"
                        id="operation-areas"
                        name="operationAreas"
                        type="text"
                        placeholder="e.g. Yaba, Ikeja, Lekki"
                        required
                      />
                    </label>
                  </div>

                  <label className="ds-field">
                    <span className="ds-field-label">Agent onboarding route</span>
                    <select
                      className="ds-select"
                      id="agent-onboarding"
                      name="onboardingMethod"
                      value={onboardingMethod}
                      onChange={(event) => setOnboardingMethod(event.target.value as 'self' | 'landlord')}
                    >
                      <option value="self">Onboard myself (pending review)</option>
                      <option value="landlord" disabled={landlords.length === 0}>
                        Request landlord verification
                      </option>
                    </select>
                    <span className="ds-field-hint">
                      Agent profiles stay pending until reviewed. This demo does not perform a real identity check.
                    </span>
                  </label>

                  {onboardingMethod === 'landlord' && (
                    <label className="ds-field">
                      <span className="ds-field-label">Landlord verifier *</span>
                      <select
                        className="ds-select"
                        id="verifying-landlord"
                        name="verifyingLandlordId"
                        defaultValue=""
                        required
                      >
                        <option value="" disabled>Select a landlord account</option>
                        {landlords.map((landlord) => (
                          <option key={landlord.id} value={landlord.id}>
                            {landlord.name} · {landlord.email}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </>
              ) : null}

              <PasswordField
                variant="onboarding"
                id="password"
                label="Password *"
                autoComplete="new-password"
                placeholder="At least 10 characters"
                value={password}
                onChange={(value) => {
                  setPassword(value);
                  setPasswordError('');
                }}
                error={passwordError}
                validateStrength
              />

              <PasswordField
                variant="onboarding"
                id="confirm-password"
                label="Confirm password *"
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(value) => {
                  setConfirmPassword(value);
                  setConfirmError('');
                }}
                error={confirmError}
              />

              <label className="ds-consent">
                <input type="checkbox" name="termsAccepted" required />
                <span>
                  I agree to the <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Notice</a>.
                </span>
              </label>

              {submitMessage && (
                <div className="ds-form-alert" role="alert">{submitMessage}</div>
              )}

              <button className="ds-btn ds-btn-primary ds-w-full" type="submit">
                Create {role} account
              </button>
            </form>
          </section>

          <p className="ds-role-switch">
            {role === 'tenant' ? (
              <>Are you a <a href="/register/landlord">landlord</a> or an <a href="/register/agent">agent</a>?</>
            ) : role === 'landlord' ? (
              <>Are you a <a href="/register/tenant">tenant</a> or an <a href="/register/agent">agent</a>?</>
            ) : (
              <>Are you a <a href="/register/tenant">tenant</a> or a <a href="/register/landlord">landlord</a>?</>
            )}
          </p>
        </div>
      </main>
    </AuthLayout>
  );
}
