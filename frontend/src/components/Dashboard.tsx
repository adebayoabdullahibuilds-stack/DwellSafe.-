import { useState, type FormEvent } from 'react';
import { AuthLayout, type RegistrationRole } from './AuthShared';
import {
  activeDemoAccount,
  addDemoApartment,
  approveDemoApartment,
  assignDemoAgent,
  LANDLORD_CONFIRMATION_STATEMENT,
  rateDemoAgent,
  rejectDemoApartment,
  readDemoState,
  revokeDemoApartment,
  reviewDemoAgent,
  respondToDemoRequest,
  signOutDemoAccount,
  submitDemoIdentity,
  updateDemoApartmentImages,
  type DemoAccount,
  type DemoIdentityDocumentType,
  type DemoListingVerification,
  type DemoState,
} from '../data/demoStore';
import { fallbackPropertyImages, type PropertyImage } from '../data/listings';
import { PropertyImageManager } from './PropertyImageManager';
import { DemoImage } from './DemoImage';

function formatRent(amount: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

function DemoDashboardNotice() {
  return (
    <div className="form-alert form-alert-warning" role="note">
      Demo only: information and uploaded photos are saved in this browser, are not backed up or shared with other devices, and are not protected by secure authentication. Never select real identity documents or enter real personal or property data.
    </div>
  );
}

function listingVerificationStatus(record: DemoListingVerification | undefined) {
  if (!record) return 'Pending review';
  return record.status.charAt(0).toUpperCase() + record.status.slice(1);
}

function IdentityVerificationPanel({ account, onResult }: { account: DemoAccount; onResult: (message: string, submitted?: boolean) => void }) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    const file = formData.get('identityDocument');
    if (!(file instanceof File) || file.size === 0) {
      onResult('Choose a sample document to simulate an identity verification request.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onResult('Choose a sample document smaller than 5 MB.');
      return;
    }
    if (file.type !== 'application/pdf' && !file.type.startsWith('image/')) {
      onResult('Choose an image or PDF document.');
      return;
    }

    try {
      submitDemoIdentity(account.id, String(formData.get('documentType')) as DemoIdentityDocumentType);
      form.reset();
      onResult('Demo request recorded as pending. The selected file was not uploaded or saved.', true);
    } catch (error) {
      onResult(error instanceof Error ? error.message : 'Could not record this demo verification request.');
    }
  };

  return (
    <section className="dashboard-section">
      <p className="eyebrow">Identity checks · {account.role}</p>
      <h2>Identity verification</h2>
      <p className="dashboard-empty">
        Status: <strong>{account.identityStatus === 'pending' ? 'Pending review' : 'Not submitted'}</strong>
        {account.identityDocumentType && <> · Document type: {account.identityDocumentType === 'nin' ? 'NIN' : account.identityDocumentType === 'voters-card' ? 'Voter’s card' : 'Driver’s license'}</>}
      </p>
      <div className="form-alert form-alert-warning" role="alert">
        <strong>Privacy & Security Warning:</strong> Do not upload real government-issued identity documents (NIN slips, voter’s cards, or driver’s licenses) in this demonstration environment. Real document verification requires encrypted server-side KMS storage and audited verification reviewers.
      </div>
      <form className="dashboard-form identity-form" onSubmit={handleSubmit}>
        <label>Document type
          <select name="documentType" defaultValue="" required>
            <option value="" disabled>Select an identity document</option>
            <option value="nin">National Identity Number (NIN)</option>
            <option value="voters-card">Voter’s card</option>
            <option value="drivers-license">Driver’s license</option>
          </select>
        </label>
        <label>Sample document (image or PDF)
          <input name="identityDocument" type="file" accept="image/*,application/pdf" required />
        </label>
        <button className="button button-primary" type="submit">Submit demo verification</button>
      </form>
      <p className="field-hint">Applies equally to tenants, landlords, and agents. This prototype records only the document category and pending status. The selected file and ID number are never uploaded or stored. Real verification needs secure authentication, storage, and a reviewer.</p>
    </section>
  );
}

function agentRatingSummary(data: DemoState, agentId: string) {
  const ratings = data.ratings.filter((rating) => rating.agentId === agentId);
  if (!ratings.length) return 'No tenant ratings yet';
  const average = ratings.reduce((sum, rating) => sum + rating.score, 0) / ratings.length;
  return `${average.toFixed(1)} / 5 · ${ratings.length} ${ratings.length === 1 ? 'rating' : 'ratings'}`;
}

export function DashboardPage({ role }: { role: RegistrationRole }) {
  const [data, setData] = useState<DemoState>(() => readDemoState());
  const [message, setMessage] = useState('');
  const [verificationReasons, setVerificationReasons] = useState<Record<string, string>>({});
  const [draftImages, setDraftImages] = useState<PropertyImage[]>([]);
  const [photoEditorPropertyId, setPhotoEditorPropertyId] = useState<string | null>(null);
  const account = activeDemoAccount(data);

  const refresh = () => setData(readDemoState());
  const handleUpdatePropertyImages = (propertyId: string, images: PropertyImage[]) => {
    try {
      updateDemoApartmentImages(account?.id ?? '', propertyId, images);
      setMessage('Property photos updated.');
      refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not update the property photos.');
    }
  };
  const handleIdentityResult = (result: string, submitted = false) => {
    setMessage(result);
    if (submitted) refresh();
  };
  const handleSignOut = () => {
    signOutDemoAccount();
    window.location.assign('/');
  };

  if (!account || account.role !== role) {
    return (
      <AuthLayout>
        <main className="auth-main single-auth-main">
          <section className="auth-card auth-card-centered">
            <p className="eyebrow">Demo dashboard</p>
            <h1>Choose a demo account</h1>
            <p>Sign in with an account saved in this browser to open this dashboard.</p>
            <a className="button button-primary auth-submit" href="/login">Continue to sign in</a>
            <p className="auth-switch"><a href="/">Return to DwellSafe</a></p>
          </section>
        </main>
      </AuthLayout>
    );
  }

  if (role === 'landlord') {
    const apartments = data.apartments.filter((apartment) => apartment.landlordId === account.id);
    const occupiedApartments = apartments.filter((apartment) => apartment.occupantId !== null);
    const tenantCount = new Set(occupiedApartments.map((apartment) => apartment.occupantId)).size;
    const verifiedAgents = data.accounts.filter((person) => person.role === 'agent' && person.agentOnboardingStatus === 'verified');
    const pendingAgents = data.accounts.filter((person) => person.role === 'agent'
      && person.agentOnboardingStatus === 'pending'
      && person.agentOnboardingMethod === 'landlord'
      && person.verifyingLandlordId === account.id);
    const apartmentIds = new Set(apartments.map((apartment) => apartment.id));
    const pendingRequests = data.requests.filter(
      (request) => apartmentIds.has(request.apartmentId) && request.status === 'pending',
    );
    const listingVerifications = (data.verificationRecords ?? []).filter((record) => record.landlordId === account.id);
    const pendingListingReviews = listingVerifications.filter((record) => record.status === 'pending');

    const handleAddApartment = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const values = new FormData(form);
      try {
        addDemoApartment({
          landlordId: account.id,
          agentId: String(values.get('agentId') ?? '') || null,
          title: String(values.get('title') ?? '').trim(),
          location: String(values.get('location') ?? '').trim(),
          neighborhood: String(values.get('neighborhood') ?? '').trim(),
          state: String(values.get('state') ?? '').trim(),
          propertyType: String(values.get('propertyType') ?? ''),
          rent: Number(values.get('rent')),
          bedrooms: Number(values.get('bedrooms')),
          bathrooms: Number(values.get('bathrooms')),
          description: String(values.get('description') ?? '').trim(),
          images: draftImages,
        });
        setDraftImages([]);
        form.reset();
        setMessage('Demo apartment added to your portfolio.');
        refresh();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Could not save this demo apartment.');
      }
    };

    const handleRequest = (requestId: string, status: 'accepted' | 'declined') => {
      try {
        respondToDemoRequest(requestId, status);
        setMessage(status === 'accepted'
          ? 'Tenant request accepted. The tenant is now shown as the occupant.'
          : 'Tenant request declined.');
        refresh();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Could not update this request.');
      }
    };

    const handleAgentReview = (agentId: string, status: 'verified' | 'rejected') => {
      try {
        reviewDemoAgent(account.id, agentId, status);
        setMessage(status === 'verified'
          ? 'Agent relationship verified for this demo.'
          : 'Agent onboarding declined.');
        refresh();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Could not update this agent onboarding.');
      }
    };

    const handleAgentAssignment = (apartmentId: string, agentId: string) => {
      try {
        assignDemoAgent(account.id, apartmentId, agentId || null);
        setMessage('Apartment agent assignment updated.');
        refresh();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Could not assign this agent.');
      }
    };

    const handleListingVerification = (propertyId: string, action: 'approve' | 'reject' | 'revoke') => {
      try {
        if (action === 'approve') {
          approveDemoApartment(account.id, propertyId);
          setMessage('Simulated landlord confirmation approved for this demo listing.');
        } else if (action === 'reject') {
          rejectDemoApartment(account.id, propertyId, verificationReasons[propertyId] ?? '');
          setMessage('Demo listing confirmation rejected.');
        } else {
          revokeDemoApartment(account.id, propertyId, verificationReasons[propertyId] ?? '');
          setMessage('Simulated landlord confirmation revoked.');
        }
        refresh();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Could not update this demo listing confirmation.');
      }
    };

    return (
      <AuthLayout>
        <main className="dashboard-page">
          <div className="dashboard-heading">
            <div><p className="eyebrow">Landlord dashboard</p><h1>Welcome, {account.name}</h1><p>Manage your demo apartments and tenant requests.</p></div>
            <button className="button button-outline" type="button" onClick={handleSignOut}>Sign out</button>
          </div>
          <DemoDashboardNotice />
          <IdentityVerificationPanel account={account} onResult={handleIdentityResult} />
          {message && <div className="form-alert form-alert-warning" role="status">{message}</div>}

          <section className="dashboard-section" aria-labelledby="listing-review-heading">
            <p className="eyebrow">Simulated review · landlord confirmation</p>
            <h2 id="listing-review-heading">Listings awaiting your approval</h2>
            <p className="field-hint">Review the property details and assigned demo agent before recording your confirmation. This is not an ownership, identity, or legal-title check.</p>
            {pendingListingReviews.length ? (
              <div className="dashboard-listing-reviews">
                {pendingListingReviews.map((verification) => {
                  const apartment = apartments.find((place) => place.id === verification.propertyId);
                  if (!apartment) return null;
                  const assignedAgent = data.accounts.find((person) => person.id === apartment.agentId && person.role === 'agent');
                  const images = apartment.images
                    ? apartment.images
                    : fallbackPropertyImages(apartment.id, apartment.title);
                  const statement = assignedAgent
                    ? LANDLORD_CONFIRMATION_STATEMENT
                    : 'I confirm that I am the landlord or authorised representative responsible for this property. No agent is currently assigned to this listing. I confirm that the information and images supplied accurately represent the property to the best of my knowledge.';
                  return (
                    <article className="dashboard-listing-review" key={verification.id}>
                      <div className="review-listing-heading">
                        <div>
                          <span className="verification-pending">Pending landlord review</span>
                          <h3>{apartment.title}</h3>
                          <p>{apartment.neighborhood}, {apartment.location}, {apartment.state} · {formatRent(apartment.rent)} / year</p>
                          <p>{apartment.bedrooms} bedrooms · {apartment.bathrooms} bathrooms · {apartment.propertyType}</p>
                        </div>
                        <a className="text-link" href={`/properties/${encodeURIComponent(apartment.id)}`} target="_blank" rel="noopener noreferrer">Open property <span aria-hidden="true">↗</span></a>
                      </div>
                      <div className="review-listing-images" aria-label="Submitted sample property images">
                        {images.map((image, index) => (
                          <DemoImage key={`${typeof image === 'string' ? image : image.src}-${index}`} src={typeof image === 'string' ? image : image.thumbSrc ?? image.src} alt={typeof image === 'string' ? `${apartment.title} sample view ${index + 1}` : image.alt} loading="lazy" />
                        ))}
                      </div>
                      <p className="review-agent"><strong>Assigned agent:</strong> {assignedAgent
                        ? `${assignedAgent.name} · ${assignedAgent.agentOnboardingStatus === 'verified' ? 'landlord relationship confirmed in demo' : 'demo status not verified'}`
                        : 'No agent assigned'}</p>
                      <blockquote className="review-confirmation-statement">{statement}</blockquote>
                      <label className="review-reason-field">
                        Optional reason
                        <textarea
                          rows={2}
                          value={verificationReasons[apartment.id] ?? ''}
                          onChange={(event) => setVerificationReasons((current) => ({ ...current, [apartment.id]: event.target.value }))}
                          placeholder="Add a reason if rejecting"
                        />
                      </label>
                      <div className="dashboard-actions">
                        <button className="button button-primary" type="button" onClick={() => handleListingVerification(apartment.id, 'approve')}>Approve demo confirmation</button>
                        <button className="button button-outline" type="button" onClick={() => handleListingVerification(apartment.id, 'reject')}>Reject listing</button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : <p className="dashboard-empty">No demo listings are awaiting your review.</p>}
          </section>

          <section className="dashboard-section">
            <p className="eyebrow">Agent network</p>
            <h2>Review agent onboarding</h2>
            <p className="field-hint">Landlord verification confirms your working relationship only; it is not an identity or regulatory check.</p>
            {pendingAgents.length ? (
              <div className="dashboard-request-list">
                {pendingAgents.map((agent) => (
                  <article className="dashboard-request" key={agent.id}>
                    <div><strong>{agent.name}</strong><span>{agent.email} · {agent.agentOnboardingMethod === 'landlord' ? 'Requested landlord verification' : 'Self-onboarded'}</span></div>
                    <div className="dashboard-actions">
                      <button className="button button-primary" type="button" onClick={() => handleAgentReview(agent.id, 'verified')}>Verify relationship</button>
                      <button className="button button-outline" type="button" onClick={() => handleAgentReview(agent.id, 'rejected')}>Decline</button>
                    </div>
                  </article>
                ))}
              </div>
            ) : <p className="dashboard-empty">No agent onboarding requests need your review.</p>}
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section-heading"><div><p className="eyebrow">Your portfolio</p><h2>Apartments and occupancy</h2></div><span className="result-count"><strong>{apartments.length}</strong><span>{apartments.length === 1 ? 'apartment' : 'apartments'}</span></span></div>
            <div className="dashboard-metrics" aria-label="Portfolio occupancy">
              <div><strong>{tenantCount}</strong><span>{tenantCount === 1 ? 'tenant housed' : 'tenants housed'}</span></div>
              <div><strong>{occupiedApartments.length}</strong><span>{occupiedApartments.length === 1 ? 'unit occupied' : 'units occupied'}</span></div>
              <div><strong>{apartments.length - occupiedApartments.length}</strong><span>{apartments.length - occupiedApartments.length === 1 ? 'unit vacant' : 'units vacant'}</span></div>
            </div>
            {apartments.length ? (
              <div className="dashboard-property-grid">
                {apartments.map((apartment) => {
                  const occupant = data.accounts.find((person) => person.id === apartment.occupantId);
                  return (
                    <article className="dashboard-property-card" key={apartment.id}>
                      <p className="property-type">{apartment.propertyType}</p>
                      <h3>{apartment.title}</h3>
                      <p>{apartment.neighborhood}, {apartment.location}, {apartment.state}</p>
                      <p><strong>{formatRent(apartment.rent)}</strong> / year · {apartment.bedrooms} bed · {apartment.bathrooms} bath</p>
                      <div className="portfolio-verification-status">
                        <span className={`verification-state is-${listingVerifications.find((record) => record.propertyId === apartment.id)?.status ?? 'pending'}`}>
                          {listingVerificationStatus(listingVerifications.find((record) => record.propertyId === apartment.id))}
                        </span>
                        {listingVerifications.find((record) => record.propertyId === apartment.id)?.status === 'approved' && (
                          <button className="text-link revoke-confirmation" type="button" onClick={() => handleListingVerification(apartment.id, 'revoke')}>
                            Revoke confirmation
                          </button>
                        )}
                      </div>
                      <label className="agent-assignment">Assigned agent
                        <select value={apartment.agentId ?? ''} onChange={(event) => handleAgentAssignment(apartment.id, event.target.value)}>
                          <option value="">No agent assigned</option>
                          {verifiedAgents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name} · {agentRatingSummary(data, agent.id)}</option>)}
                        </select>
                      </label>
                      <div className="occupant-summary">
                        <strong>{occupant ? 'Occupied · 1 tenant' : 'Vacant · 0 tenants'}</strong>
                        {occupant && <span>{occupant.name} · {occupant.email}</span>}
                      </div>
                      <button
                        type="button"
                        className="button button-outline photo-manager-toggle"
                        onClick={() => setPhotoEditorPropertyId(photoEditorPropertyId === apartment.id ? null : apartment.id)}
                      >
                        {photoEditorPropertyId === apartment.id ? 'Close photo manager' : `Manage photos (${apartment.images?.length ?? 0})`}
                      </button>
                      {photoEditorPropertyId === apartment.id && (
                        <PropertyImageManager
                          images={apartment.images?.every((image) => typeof image !== 'string')
                            ? apartment.images as PropertyImage[]
                            : []}
                          onChange={(images) => handleUpdatePropertyImages(apartment.id, images)}
                        />
                      )}
                    </article>
                  );
                })}
              </div>
            ) : <p className="dashboard-empty">You have not added any apartments yet.</p>}
          </section>

          <section className="dashboard-section">
            <p className="eyebrow">Tenant requests</p>
            <h2>Requests awaiting your response</h2>
            {pendingRequests.length ? (
              <div className="dashboard-request-list">
                {pendingRequests.map((request) => {
                  const tenant = data.accounts.find((person) => person.id === request.tenantId);
                  const apartment = apartments.find((place) => place.id === request.apartmentId);
                  if (!tenant || !apartment) return null;
                  return (
                    <article className="dashboard-request" key={request.id}>
                      <div><strong>{tenant.name}</strong><span>{tenant.email}</span><span>Interested in: {apartment.title}</span><span>Connection: {account.name} → {request.agentId ? data.accounts.find((person) => person.id === request.agentId)?.name ?? 'Agent' : 'No agent assigned'} → {tenant.name}</span></div>
                      <div className="dashboard-actions">
                        <button className="button button-primary" type="button" onClick={() => handleRequest(request.id, 'accepted')}>Accept</button>
                        <button className="button button-outline" type="button" onClick={() => handleRequest(request.id, 'declined')}>Decline</button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : <p className="dashboard-empty">There are no pending tenant requests.</p>}
          </section>

          <section className="dashboard-section">
            <p className="eyebrow">Add to your portfolio</p>
            <h2>List an apartment</h2>
            <form className="dashboard-form" onSubmit={handleAddApartment}>
              <label>Listing title<input name="title" required minLength={4} placeholder="e.g. Two-bedroom flat near the park" /></label>
              <label>Property category<select name="propertyType" defaultValue="" required><option value="" disabled>Select a category</option><option>Self-contained</option><option>Mini flat</option><option>2-bedroom flat</option><option>3-bedroom flat</option><option>Duplex</option></select></label>
              <label>City<input name="location" required placeholder="e.g. Lagos" /></label>
              <label>Neighborhood<input name="neighborhood" required placeholder="e.g. Yaba" /></label>
              <label>Assign verified agent<select name="agentId" defaultValue=""><option value="">No agent</option>{verifiedAgents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name} · {agentRatingSummary(data, agent.id)}</option>)}</select></label>
              <label>State<input name="state" required placeholder="e.g. Lagos" /></label>
              <label>Yearly rent (₦)<input name="rent" type="number" min="1" required /></label>
              <label>Bedrooms<input name="bedrooms" type="number" min="0" max="20" required /></label>
              <label>Bathrooms<input name="bathrooms" type="number" min="1" max="20" required /></label>
              <label className="dashboard-form-wide">Description<textarea name="description" rows={3} required minLength={10} /></label>
              <div className="dashboard-form-wide">
                <PropertyImageManager images={draftImages} onChange={setDraftImages} />
              </div>
              <button className="button button-primary" type="submit">Add demo apartment</button>
            </form>
          </section>
        </main>
      </AuthLayout>
    );
  }

  if (role === 'tenant') {
    const occupied = data.apartments.find((apartment) => apartment.occupantId === account.id);
    const requests = data.requests
      .filter((request) => request.tenantId === account.id)
      .map((request) => ({
        ...request,
        apartment: data.apartments.find((apartment) => apartment.id === request.apartmentId),
      }))
      .filter((request) => request.apartment);

    const handleRating = (event: FormEvent<HTMLFormElement>, requestId: string) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      try {
        rateDemoAgent(requestId, account.id, Number(new FormData(form).get('score')));
        setMessage('Your demo agent rating was saved.');
        refresh();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Could not save this demo rating.');
      }
    };

    return (
      <AuthLayout>
        <main className="dashboard-page">
          <div className="dashboard-heading">
            <div><p className="eyebrow">Tenant dashboard</p><h1>Welcome, {account.name}</h1><p>See your current apartment and follow up on your demo requests.</p></div>
            <button className="button button-outline" type="button" onClick={handleSignOut}>Sign out</button>
          </div>
          <DemoDashboardNotice />
          <IdentityVerificationPanel account={account} onResult={handleIdentityResult} />
          {message && <div className="form-alert form-alert-warning" role="status">{message}</div>}
          <section className="dashboard-section">
            <p className="eyebrow">Your home</p>
            <h2>Current apartment</h2>
            {occupied ? (
              <article className="dashboard-property-card">
                <p className="property-type">{occupied.propertyType}</p>
                <h3>{occupied.title}</h3>
                <p>{occupied.neighborhood}, {occupied.location}, {occupied.state}</p>
                <p><strong>{formatRent(occupied.rent)}</strong> / year · {occupied.bedrooms} bed · {occupied.bathrooms} bath</p>
              </article>
            ) : <p className="dashboard-empty">No apartment has been assigned to your demo account yet.</p>}
          </section>
          <section className="dashboard-section">
            <p className="eyebrow">Apartment requests</p>
            <h2>Your requests</h2>
            {requests.length ? (
              <div className="dashboard-request-list">
                {requests.map(({ id, status, apartment, agentId }) => apartment && (
                  <article className="dashboard-request dashboard-request-stacked" key={id}>
                    <div>
                      <strong>{apartment.title}</strong>
                      <span>{apartment.neighborhood}, {apartment.location}</span>
                      <span>Connection: {data.accounts.find((person) => person.id === apartment.landlordId)?.name ?? 'Landlord'} → {agentId ? data.accounts.find((person) => person.id === agentId)?.name ?? 'Agent' : 'No agent assigned'} → {account.name}</span>
                      {agentId && <span>Agent rating: {agentRatingSummary(data, agentId)}</span>}
                    </div>
                    <span className={`request-status is-${status}`}>{status}</span>
                    {status === 'accepted' && agentId && !data.ratings.some((rating) => rating.requestId === id) && (
                      <form className="agent-rating-form" onSubmit={(event) => handleRating(event, id)}>
                        <label>Rate your agent
                          <select name="score" defaultValue="" required>
                            <option value="" disabled>Choose stars</option>
                            {[5, 4, 3, 2, 1].map((score) => <option key={score} value={score}>{score} {score === 1 ? 'star' : 'stars'}</option>)}
                          </select>
                        </label>
                        <button className="button button-outline" type="submit">Save rating</button>
                      </form>
                    )}
                  </article>
                ))}
              </div>
            ) : <p className="dashboard-empty">You have not requested an apartment yet.</p>}
          </section>
          <a className="button button-primary" href="/properties">Search homes and contact agents</a>
        </main>
      </AuthLayout>
    );
  }

  const assignedApartments = data.apartments.filter((apartment) => apartment.agentId === account.id);
  const occupiedApartments = assignedApartments.filter((apartment) => apartment.occupantId !== null);
  const housedTenantIds = new Set(occupiedApartments.map((apartment) => apartment.occupantId));

  return (
    <AuthLayout>
      <main className="dashboard-page">
        <div className="dashboard-heading">
          <div><p className="eyebrow">Agent dashboard</p><h1>Welcome, {account.name}</h1><p>Follow your landlord connections, property assignments, and tenant feedback.</p></div>
          <button className="button button-outline" type="button" onClick={handleSignOut}>Sign out</button>
        </div>
        <DemoDashboardNotice />
        <IdentityVerificationPanel account={account} onResult={handleIdentityResult} />
        {message && <div className="form-alert form-alert-warning" role="status">{message}</div>}
        <section className="dashboard-section">
          <p className="eyebrow">Agent onboarding</p>
          <h2>{account.agentOnboardingStatus === 'verified' ? 'Landlord relationship verified' : account.agentOnboardingStatus === 'rejected' ? 'Onboarding declined' : 'Awaiting landlord review'}</h2>
          <p className="dashboard-empty">
            Route: {account.agentOnboardingMethod === 'landlord' ? 'Landlord verification' : 'Self-onboarding'}
            {account.verifyingLandlordId && <> · Verifier: {data.accounts.find((person) => person.id === account.verifyingLandlordId)?.name ?? 'Landlord'}</>}
            {' · '}Tenant rating: {agentRatingSummary(data, account.id)}
          </p>
          <p className="field-hint">A landlord’s confirmation describes a business relationship only. It does not verify your identity, licence, or legal authority.</p>
        </section>
        <section className="dashboard-section">
          <p className="eyebrow">Landlord network</p>
          <h2>Assigned properties and tenants housed</h2>
          <div className="dashboard-metrics" aria-label="Agent occupancy">
            <div><strong>{housedTenantIds.size}</strong><span>{housedTenantIds.size === 1 ? 'tenant housed' : 'tenants housed'}</span></div>
            <div><strong>{occupiedApartments.length}</strong><span>{occupiedApartments.length === 1 ? 'assigned unit occupied' : 'assigned units occupied'}</span></div>
            <div><strong>{assignedApartments.length - occupiedApartments.length}</strong><span>{assignedApartments.length - occupiedApartments.length === 1 ? 'assigned unit vacant' : 'assigned units vacant'}</span></div>
          </div>
          {assignedApartments.length ? (
            <div className="dashboard-property-grid">
              {assignedApartments.map((apartment) => {
                const landlord = data.accounts.find((person) => person.id === apartment.landlordId);
                const tenantRequests = data.requests.filter((request) => request.apartmentId === apartment.id && request.agentId === account.id);
                const occupant = data.accounts.find((person) => person.id === apartment.occupantId);
                return (
                  <article className="dashboard-property-card" key={apartment.id}>
                    <p className="property-type">{apartment.propertyType}</p>
                    <h3>{apartment.title}</h3>
                    <p>{apartment.neighborhood}, {apartment.location}, {apartment.state}</p>
                    <div className="occupant-summary"><strong>Landlord</strong><span>{landlord?.name ?? 'Unknown landlord'}</span></div>
                    <div className="occupant-summary"><strong>{occupant ? 'Occupied · 1 tenant housed' : 'Vacant · 0 tenants housed'}</strong>{occupant && <span>{occupant.name}</span>}</div>
                    <div className="occupant-summary"><strong>Tenant inquiries</strong><span>{tenantRequests.length ? tenantRequests.map((request) => {
                      const tenant = data.accounts.find((person) => person.id === request.tenantId);
                      return `${tenant?.name ?? 'Tenant'} (${request.status})`;
                    }).join(' · ') : 'No requests yet'}</span></div>
                    <button
                      type="button"
                      className="button button-outline photo-manager-toggle"
                      onClick={() => setPhotoEditorPropertyId(photoEditorPropertyId === apartment.id ? null : apartment.id)}
                    >
                      {photoEditorPropertyId === apartment.id ? 'Close photo manager' : `Manage photos (${apartment.images?.length ?? 0})`}
                    </button>
                    {photoEditorPropertyId === apartment.id && (
                      <PropertyImageManager
                        images={apartment.images?.every((image) => typeof image !== 'string')
                          ? apartment.images as PropertyImage[]
                          : []}
                        onChange={(images) => handleUpdatePropertyImages(apartment.id, images)}
                      />
                    )}
                  </article>
                );
              })}
            </div>
          ) : <p className="dashboard-empty">No landlords have assigned a property to you yet. Ask a landlord to verify your relationship and add you to a listing.</p>}
        </section>
        <a className="button button-outline" href="/">Return to DwellSafe</a>
      </main>
    </AuthLayout>
  );
}
