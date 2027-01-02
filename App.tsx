import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {
  api,
  clearTokens,
  getApiUrl,
  hasAccessToken,
  saveTokens,
  setApiUrl,
  verifyEmail,
} from './src/api';
import {
  approveApplicationFinal as sendFinalApproval,
  markNotificationRead,
  recordManualApplication as sendManualApplication,
  saveAndConfirmResume,
  updateApplicationStatus as sendApplicationStatus,
  uploadResume,
} from './src/workflows';
import * as SecureStore from 'expo-secure-store';
import { Ionicons } from '@expo/vector-icons';

type Tab = 'Home' | 'Jobs' | 'Saved' | 'Applications' | 'Resumes' | 'Assistant' | 'Notifications' | 'Preferences' | 'Profile';
type ApiItem = Record<string, any>;

const tabs: Tab[] = ['Home', 'Jobs', 'Saved', 'Applications', 'Resumes', 'Assistant', 'Notifications', 'Preferences', 'Profile'];

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleVerificationLink = useCallback(async (url: string | null | undefined) => {
    if (!url) return;

    try {
      const parsedUrl = new URL(url);
      const token = parsedUrl.searchParams.get('token');

      if (!token) return;

      const result = await verifyEmail(token);

      Alert.alert(
        'Email verified',
        result.message || 'Your email is verified. You can now sign in.'
      );
    } catch (cause) {
      Alert.alert(
        'Verification failed',
        cause instanceof Error ? cause.message : 'Please try again.'
      );
    }
  }, []);

  useEffect(() => {
    hasAccessToken()
      .then(setAuthenticated)
      .finally(() => setLoading(false));

    Linking.getInitialURL().then((url) => {
      if (url) {
        handleVerificationLink(url);
      }
    });

    const subscription = Linking.addEventListener('url', ({ url }) => {
      void handleVerificationLink(url);
    });

    return () => subscription.remove();
  }, [handleVerificationLink]);

  if (loading) {
    return (
      <Centered>
        <ActivityIndicator size="large" color="#3157d5" />
      </Centered>
    );
  }

  if (!authenticated) {
    return <Login onLogin={() => setAuthenticated(true)} />;
  }

  return <Workspace onLogout={() => setAuthenticated(false)} />;
}

function Centered({ children }: { children: React.ReactNode }) {
  return <SafeAreaView style={styles.centered}>{children}</SafeAreaView>;
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [backendUrl, setBackendUrl] = useState('');
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getApiUrl().then(setBackendUrl);
  }, []);

  async function submit() {
    setBusy(true);
    setError('');
    try {
      await setApiUrl(backendUrl);
      if (registering) {
        if (fullName.trim().length < 2) {
          setError('Enter your full name to register.');
          return;
        }
        const result = await api('/api/v1/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password, full_name: fullName.trim() }),
        });
        setError('Account created successfully! Please check your email and click the verification link before signing in.');
        setRegistering(false);
        return;
      }
      const result = await api('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      await saveTokens(result.access_token, result.refresh_token);
      onLogin();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to connect to the backend');
    } finally {
      setBusy(false);
    }
  }

  
  return (
    <SafeAreaView style={styles.authScreen}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingVertical: 25,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.brand}>Job Assistant</Text>

          <Text style={styles.heading}>
            {registering ? 'Create your account' : 'Welcome back'}
          </Text>

          <Text style={styles.muted}>
            Sign in to sync your job search across your devices.
          </Text>

          <Field
            label="Backend URL"
            value={backendUrl}
            onChangeText={setBackendUrl}
            autoCapitalize="none"
          />

          <Text style={styles.hint}>
            Use your computer’s LAN IP on a physical phone. The default works with the Android emulator.
          </Text>

          {registering ? (
            <Field
              label="Full name"
              value={fullName}
              onChangeText={setFullName}
            />
          ) : null}

          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <ActionButton
            title={
              busy
                ? 'Please wait…'
                : registering
                ? 'Create account'
                : 'Sign in'
            }
            onPress={submit}
            disabled={busy}
          />

          <Pressable onPress={() => setRegistering(!registering)}>
            <Text style={styles.link}>
              {registering
                ? 'Already have an account? Sign in'
                : 'New here? Create an account'}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Workspace({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>('Home');
  async function logout() {
    try {
      const refreshToken = await SecureStore.getItemAsync('refresh_token');
      if (refreshToken) {
        await api('/api/v1/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      }
    } catch {
      // Clear local credentials even if the server is unreachable.
    } finally {
      await clearTokens();
      onLogout();
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topbar}>
        <Text style={styles.brand}>Job Assistant</Text>
        <Pressable onPress={logout}><Text style={styles.link}>Sign out</Text></Pressable>
      </View>
      <View style={styles.content}>
        {tab === 'Home' ? <Home /> : null}
        {tab === 'Jobs' ? <Jobs /> : null}
        {tab === 'Saved' ? <SavedJobs /> : null}
        {tab === 'Applications' ? <Applications /> : null}
        {tab === 'Resumes' ? <ResumeLibrary /> : null}
        {tab === 'Assistant' ? <Assistant /> : null}
        {tab === 'Notifications' ? <Notifications /> : null}
        {tab === 'Preferences' ? <Preferences /> : null}
        {tab === 'Profile' ? <Profile /> : null}
      </View>
      <ScrollView horizontal style={styles.tabs} contentContainerStyle={styles.tabBar} showsHorizontalScrollIndicator={false}>
        {tabs.map((item) => (
          <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: tab === item }} style={styles.tab} onPress={() => setTab(item)}>
            <Text style={[styles.tabText, tab === item && styles.tabActive]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function useResource<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const loadRef = useRef(load);
  loadRef.current = load;
  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await loadRef.current());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load data');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  return { data, error, loading, refresh, setData };
}

function Home() {
  const recommendations = useResource(async () => (await api('/api/v1/jobs/recommendations')).data as ApiItem[]);
  const quota = useResource(async () => (await api('/api/v1/quotas/current')).data as ApiItem);
  const [actionError, setActionError] = useState('');

  async function approveRecommendation(id: string) {
    setActionError('');
    try {
      await api(`/api/v1/jobs/recommendations/${id}/accept`, { method: 'POST' });
      await recommendations.refresh();
      Alert.alert('Application started', 'The job was approved and added to your application tracker.');
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Unable to approve this job');
    }
  }

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={recommendations.loading} onRefresh={() => { void recommendations.refresh(); void quota.refresh(); }} />}>
      <Text style={styles.heading}>Your search</Text>
      <Text style={styles.muted}>Recommendations and quota are loaded from your shared account.</Text>
      {quota.data ? <Card title="Daily assisted quota" detail={`${quota.data.remaining} of ${quota.data.daily_limit} remaining`} /> : null}
      <ErrorText value={quota.error || recommendations.error || actionError} />
      {recommendations.loading && !recommendations.data ? <ActivityIndicator /> : null}
      {(recommendations.data || []).map((item) => (
        <Card key={item.id} title={item.job.title} detail={`${item.match_score}% match · ${item.authenticity} · ${item.job.location || 'Location unspecified'}`}>
          <ActionButton title="Approve job" onPress={() => approveRecommendation(item.id)} />
        </Card>
      ))}
      {!recommendations.loading && recommendations.data?.length === 0 ? <Text style={styles.muted}>No recommendations are available yet.</Text> : null}
    </ScrollView>
  );
}

function Jobs() {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [jobs, setJobs] = useState<ApiItem[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const saved = useResource(async () => (await api('/api/v1/saved-jobs')).data as ApiItem[]);

  useEffect(() => {
    setSavedIds(new Set((saved.data || []).map((entry) => entry.job.id)));
  }, [saved.data]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (location.trim()) params.set('location', location.trim());
      if (workMode) params.set('work_mode', workMode);
      api(`/api/v1/jobs?${params.toString()}`)
        .then((response) => {
          if (active) setJobs(response.data);
        })
        .catch((cause) => {
          if (active) setError(cause instanceof Error ? cause.message : 'Unable to load jobs');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, location, workMode, refreshVersion]);

  async function toggleSaved(job: ApiItem) {
    setError('');
    try {
      if (savedIds.has(job.id)) {
        await api(`/api/v1/jobs/${encodeURIComponent(job.id)}/save`, { method: 'DELETE' });
        setSavedIds((current) => {
          const next = new Set(current);
          next.delete(job.id);
          return next;
        });
      } else {
        await api(`/api/v1/jobs/${encodeURIComponent(job.id)}/save`, { method: 'POST' });
        setSavedIds((current) => new Set(current).add(job.id));
      }
      await saved.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update saved jobs');
    }
  }

  async function showDetails(job: ApiItem) {
    try {
      const [detail, report] = await Promise.all([
        api(`/api/v1/jobs/${encodeURIComponent(job.id)}`),
        api(`/api/v1/jobs/${encodeURIComponent(job.id)}/verification`),
      ]);
      const verification = report.data;
      Alert.alert(
        detail.data.job_title,
        `${detail.data.job_description || 'No description provided.'}\n\nRisk signals: ${verification.risk_classification}${verification.risk_score == null ? '' : ` · score ${verification.risk_score}`}\nThese rules-based signals are not proof that a listing is genuine.`,
        [
          { text: 'Close', style: 'cancel' },
          {
            text: 'Open listing',
            onPress: () => {
              try {
                const url = new URL(detail.data.original_url);
                if (url.protocol !== 'https:' && url.protocol !== 'http:') {
                  throw new Error('Unsupported listing URL');
                }
                void Linking.openURL(url.toString());
              } catch {
                Alert.alert('Listing unavailable', 'This listing does not have a valid web address.');
              }
            },
          },
        ],
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load job details');
    }
  }

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={loading || saved.loading} onRefresh={() => { void saved.refresh(); setRefreshVersion((version) => version + 1); }} />}>
      <Text style={styles.heading}>Jobs</Text>
      <Field label="Role or keyword" value={query} onChangeText={setQuery} autoCapitalize="none" />
      <Field label="Location" value={location} onChangeText={setLocation} />
      <Field label="Work arrangement (remote, hybrid, onsite)" value={workMode} onChangeText={setWorkMode} autoCapitalize="none" />
      <ErrorText value={error || saved.error} />
      {loading ? <ActivityIndicator /> : null}
      {jobs.map((job) => (
        <Card key={job.id} title={job.job_title} detail={`${job.location || 'Location unspecified'} · ${job.work_mode || 'Work mode unspecified'}`}>
          <Pressable accessibilityRole="button" onPress={() => void showDetails(job)}><Text style={styles.link}>View details and risk signals</Text></Pressable>
          <ActionButton title={savedIds.has(job.id) ? 'Remove saved job' : 'Save job'} onPress={() => void toggleSaved(job)} />
        </Card>
      ))}
      {!loading && !error && jobs.length === 0 ? <Text style={styles.muted}>No active listings match these filters.</Text> : null}
    </ScrollView>
  );
}

function SavedJobs() {
  const resource = useResource(async () => (await api('/api/v1/saved-jobs')).data as ApiItem[]);
  async function remove(jobId: string) {
    try {
      await api(`/api/v1/jobs/${encodeURIComponent(jobId)}/save`, { method: 'DELETE' });
      await resource.refresh();
    } catch (cause) {
      Alert.alert('Unable to remove saved job', cause instanceof Error ? cause.message : 'Please try again.');
    }
  }
  return (
    <ScrollView refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.refresh} />}>
      <Text style={styles.heading}>Saved jobs</Text>
      <ErrorText value={resource.error} />
      {(resource.data || []).map((entry) => (
        <Card key={entry.id} title={entry.job.job_title} detail={`${entry.job.location || 'Location unspecified'} · ${entry.job.work_mode || 'Work mode unspecified'}`}>
          <ActionButton title="Remove" onPress={() => void remove(entry.job.id)} />
        </Card>
      ))}
      {!resource.loading && resource.data?.length === 0 ? <Text style={styles.muted}>Your saved jobs appear here across your devices.</Text> : null}
    </ScrollView>
  );
}

function ResumeLibrary() {
  const resumes = useResource(async () => (await api('/api/v1/resumes')).data as ApiItem[]);
  const [label, setLabel] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [extractionText, setExtractionText] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function upload() {
    setMessage('');
    try {
      const selection = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (selection.canceled) return;
      const file = selection.assets[0];
      setBusy(true);
      const result = await uploadResume(file, label);
      setLabel('');
      setMessage(result.message || 'Resume uploaded.');
      await resumes.refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Resume upload failed.');
    } finally {
      setBusy(false);
    }
  }

  async function review(resumeId: string) {
    setMessage('');
    setSelectedId(resumeId);
    setExtractionText('');
    try {
      const result = await api(`/api/v1/resumes/${encodeURIComponent(resumeId)}/extraction`);
      setExtractionText(JSON.stringify(result.data || {}, null, 2));
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to load extracted resume data.');
    }
  }

  async function saveAndConfirm() {
    if (!selectedId) return;
    setBusy(true);
    setMessage('');
    try {
      await saveAndConfirmResume(selectedId, extractionText);
      setMessage('Resume information reviewed and confirmed.');
      setSelectedId('');
      setExtractionText('');
      await resumes.refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to confirm resume information.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(resumeId: string) {
    try {
      await api(`/api/v1/resumes/${encodeURIComponent(resumeId)}`, { method: 'DELETE' });
      if (selectedId === resumeId) {
        setSelectedId('');
        setExtractionText('');
      }
      await resumes.refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to delete resume.');
    }
  }

  function confirmRemove(resumeId: string) {
    Alert.alert('Delete resume?', 'This removes the resume file and its extracted information from your account.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void remove(resumeId) },
    ]);
  }

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={resumes.loading} onRefresh={resumes.refresh} />}>
      <Text style={styles.heading}>Resume library</Text>
      <Text style={styles.muted}>Upload a PDF or DOCX, review extracted information, then confirm it for your account.</Text>
      <Field label="Resume label" value={label} onChangeText={setLabel} />
      <ActionButton title={busy ? 'Please wait…' : 'Choose and upload resume'} disabled={busy} onPress={() => void upload()} />
      <ErrorText value={resumes.error} />
      {message ? <Text accessibilityRole="alert" style={styles.muted}>{message}</Text> : null}
      {(resumes.data || []).map((resume) => (
        <Card key={resume.id} title={resume.label} detail={`${resume.extraction_status} · ${resume.confirmation_status}`}>
          <ActionButton title="Review extracted information" onPress={() => void review(resume.id)} />
          <ActionButton title="Delete resume" onPress={() => confirmRemove(resume.id)} />
        </Card>
      ))}
      {selectedId ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Review extracted information</Text>
          <Text style={styles.muted}>Edit the JSON if needed. Confirmation is sent only after the backend saves these corrections.</Text>
          <TextInput
            accessibilityLabel="Extracted resume data"
            multiline
            value={extractionText}
            onChangeText={setExtractionText}
            style={[styles.input, styles.multiline, styles.codeInput]}
          />
          <ActionButton title={busy ? 'Saving…' : 'Save corrections and confirm'} disabled={busy} onPress={() => void saveAndConfirm()} />
        </View>
      ) : null}
    </ScrollView>
  );
}

function Applications() {
  const resource = useResource(async () => (await api('/api/v1/applications')).data as ApiItem[]);

  function approveFinal(application: ApiItem) {
    Alert.alert(
      'Final approval required',
      'This records your approval to continue. You will still apply on the employer website yourself.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: () => {
            void sendFinalApproval(application.id)
              .then(resource.refresh)
              .catch((cause) => Alert.alert('Approval failed', cause instanceof Error ? cause.message : 'Unable to approve application.'));
          },
        },
      ],
    );
  }

  async function openEmployerSite(application: ApiItem) {
    try {
      const result = await api(`/api/v1/jobs/${encodeURIComponent(application.job_id)}`);
      const url = new URL(result.data.original_url);
      if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Unsupported application URL');
      await Linking.openURL(url.toString());
    } catch (cause) {
      Alert.alert('Unable to open job site', cause instanceof Error ? cause.message : 'This job does not have a valid application link.');
    }
  }

  function recordManualApplication(application: ApiItem) {
    Alert.alert(
      'Confirm manual application',
      'Only continue after you have submitted the application on the employer website.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'I applied',
          onPress: () => {
            void sendManualApplication(application.id)
              .then(resource.refresh)
              .catch((cause) => Alert.alert('Unable to record application', cause instanceof Error ? cause.message : 'Please try again.'));
          },
        },
      ],
    );
  }

  function updateStatus(application: ApiItem, status: string) {
    Alert.alert(
      'Update application status?',
      `Confirm that the employer has updated this application to "${status.replaceAll('_', ' ')}".`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm status',
          onPress: () => {
            void sendApplicationStatus(application.id, status)
              .then(resource.refresh)
              .catch((cause) => Alert.alert('Status update failed', cause instanceof Error ? cause.message : 'Please try again.'));
          },
        },
      ],
    );
  }

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.refresh} />}>
      <Text style={styles.heading}>Applications</Text>
      <ErrorText value={resource.error} />
      {(resource.data || []).map((item) => (
        <Card key={item.id} title={item.status.replaceAll('_', ' ')} detail={`Job reference: ${item.job_id}`}>
          {item.failure_reason ? <Text style={styles.muted}>{item.failure_reason}</Text> : null}
          {item.status === 'preparing_application' ? (
            <ActionButton title="Review and give final approval" onPress={() => approveFinal(item)} />
          ) : null}
          {item.status === 'awaiting_final_confirmation' ? (
            <>
              <ActionButton title="Open employer website" onPress={() => void openEmployerSite(item)} />
              <ActionButton title="I applied manually" onPress={() => recordManualApplication(item)} />
            </>
          ) : null}
          {['applied_manually', 'submitted'].includes(item.status) ? (
            <>
              <Text style={styles.muted}>Update this status only after receiving confirmation from the employer.</Text>
              {['interview', 'assessment', 'rejected', 'offer_received', 'withdrawn'].map((status) => (
                <ActionButton key={status} title={`Mark ${status.replaceAll('_', ' ')}`} onPress={() => updateStatus(item, status)} />
              ))}
            </>
          ) : null}
        </Card>
      ))}
      {!resource.loading && resource.data?.length === 0 ? <Text style={styles.muted}>Your application tracker is empty.</Text> : null}
    </ScrollView>
  );
}

function Assistant() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function ask() {
    setBusy(true);
    setError('');
    setAnswer('');
    try {
      const result = await api('/api/v1/career/ask', { method: 'POST', body: JSON.stringify({ question }) });
      setAnswer(result.data.answer);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Career assistance is unavailable');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView>
      <Text style={styles.heading}>Career assistant</Text>
      <Text style={styles.muted}>Requires an AI provider configured by the backend.</Text>
      <Field label="Your question" value={question} onChangeText={setQuestion} multiline />
      <ActionButton title={busy ? 'Thinking…' : 'Ask'} disabled={busy || question.trim().length < 3} onPress={ask} />
      <ErrorText value={error} />
      {answer ? <Card title="Answer" detail={answer} /> : null}
    </ScrollView>
  );
}

function Notifications() {
  const resource = useResource(async () => (await api('/api/v1/notifications')).data as ApiItem[]);
  const [error, setError] = useState('');

  async function markRead(id: string) {
    setError('');
    try {
      await markNotificationRead(id);
      await resource.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update notification.');
    }
  }

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.refresh} />}>
      <Text style={styles.heading}>Notifications</Text>
      <ErrorText value={resource.error || error} />
      {(resource.data || []).map((item) => (
        <Card key={item.id} title={item.title} detail={`${item.read ? 'Read' : 'Unread'} · ${item.delivery_status || 'In-app'}`}>
          <Text style={styles.muted}>{item.message}</Text>
          {!item.read ? <ActionButton title="Mark as read" onPress={() => void markRead(item.id)} /> : null}
        </Card>
      ))}
      {!resource.loading && resource.data?.length === 0 ? <Text style={styles.muted}>You have no notifications.</Text> : null}
    </ScrollView>
  );
}

function Preferences() {
  const resource = useResource(async () => (await api('/api/v1/preferences')).data || {});
  const [preferences, setPreferences] = useState<ApiItem>({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (resource.data) setPreferences(resource.data);
  }, [resource.data]);

  function listValue(field: string): string {
    const value = preferences[field];
    return Array.isArray(value) ? value.join(', ') : '';
  }

  function setList(field: string, value: string) {
    setPreferences((current) => ({ ...current, [field]: value.split(',').map((item) => item.trim()).filter(Boolean) }));
  }

  async function save() {
    setMessage('');
    const minimum = preferences.minimum_salary === '' ? null : Number(preferences.minimum_salary);
    const maximum = preferences.maximum_salary === '' ? null : Number(preferences.maximum_salary);
    if (minimum !== null && maximum !== null && minimum > maximum) {
      setMessage('Minimum salary cannot exceed maximum salary.');
      return;
    }
    try {
      await api('/api/v1/preferences', {
        method: 'PUT',
        body: JSON.stringify({ ...preferences, minimum_salary: minimum, maximum_salary: maximum }),
      });
      setMessage('Preferences saved to your account.');
      await resource.refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to save preferences.');
    }
  }

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.refresh} />}>
      <Text style={styles.heading}>Job preferences</Text>
      <Text style={styles.muted}>Saved preferences are shared with your web account.</Text>
      <ErrorText value={resource.error} />
      <Field label="Preferred job titles (comma-separated)" value={listValue('preferred_titles')} onChangeText={(value) => setList('preferred_titles', value)} />
      <Field label="Keywords (comma-separated)" value={listValue('keywords')} onChangeText={(value) => setList('keywords', value)} />
      <Field label="Preferred locations (comma-separated)" value={listValue('locations')} onChangeText={(value) => setList('locations', value)} />
      <Field label="Work modes (comma-separated)" value={listValue('work_modes')} onChangeText={(value) => setList('work_modes', value)} />
      <Field label="Employment types (comma-separated)" value={listValue('employment_types')} onChangeText={(value) => setList('employment_types', value)} />
      <Field label="Minimum salary" value={preferences.minimum_salary == null ? '' : String(preferences.minimum_salary)} onChangeText={(value) => setPreferences((current) => ({ ...current, minimum_salary: value }))} keyboardType="numeric" />
      <Field label="Maximum salary" value={preferences.maximum_salary == null ? '' : String(preferences.maximum_salary)} onChangeText={(value) => setPreferences((current) => ({ ...current, maximum_salary: value }))} keyboardType="numeric" />
      <Field label="Salary currency" value={preferences.salary_currency || 'INR'} onChangeText={(value) => setPreferences((current) => ({ ...current, salary_currency: value.toUpperCase() }))} autoCapitalize="characters" />
      <View style={styles.switchRow}>
        <Text style={styles.label}>Include jobs without salary information</Text>
        <Switch value={Boolean(preferences.allow_unspecified_salary)} onValueChange={(value) => setPreferences((current) => ({ ...current, allow_unspecified_salary: value }))} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.label}>Open to relocation</Text>
        <Switch value={Boolean(preferences.relocation_preference)} onValueChange={(value) => setPreferences((current) => ({ ...current, relocation_preference: value }))} />
      </View>
      <ActionButton title="Save preferences" disabled={resource.loading} onPress={() => void save()} />
      {message ? <Text accessibilityRole="alert" style={styles.muted}>{message}</Text> : null}
    </ScrollView>
  );
}

function Profile() {
  const profile = useResource(async () => (await api('/api/v1/profiles/me')).data || {});
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [summary, setSummary] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!profile.data) return;
    setFullName(profile.data.full_name || '');
    setPhone(profile.data.phone || '');
    setLocation(profile.data.current_location || '');
    setSummary(profile.data.professional_summary || '');
  }, [profile.data]);

  async function save() {
    setMessage('');
    try {
      await api('/api/v1/profiles/me', {
        method: 'PUT',
        body: JSON.stringify({ full_name: fullName, phone, current_location: location, professional_summary: summary }),
      });
      setMessage('Profile saved to your account.');
      await profile.refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Unable to save profile');
    }
  }

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={profile.loading} onRefresh={profile.refresh} />}>
      <Text style={styles.heading}>Profile</Text>
      <ErrorText value={profile.error} />
      <Field label="Full name" value={fullName} onChangeText={setFullName} />
      <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label="Current location" value={location} onChangeText={setLocation} />
      <Field label="Professional summary" value={summary} onChangeText={setSummary} multiline />
      <ActionButton title="Save profile" onPress={save} disabled={profile.loading} />
      <Text style={styles.muted}>{message}</Text>
    </ScrollView>
  );
}


function Field({ label, ...props }: React.ComponentProps<typeof TextInput> & { label: string }) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = props.secureTextEntry === true;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View>
        <TextInput
          {...props}
          secureTextEntry={isPassword ? !showPassword : false}
          placeholder={label}
          placeholderTextColor="#7b8498"
          style={[
            styles.input,
            props.multiline && styles.multiline,
            isPassword && { paddingRight: 55 },
          ]}
        />

        {isPassword && (
          <Pressable
            onPress={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: 15,
              top: 0,
              bottom: 0,
              justifyContent: 'center',
            }}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#7b8498"
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

function Card({ title, detail, children }: { title: string; detail: string; children?: React.ReactNode }) {
  return <View style={styles.card}><Text style={styles.cardTitle}>{title}</Text><Text style={styles.muted}>{detail}</Text>{children ? <View style={styles.cardActions}>{children}</View> : null}</View>;
}

function ActionButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable disabled={disabled} onPress={onPress} style={[styles.button, disabled && styles.buttonDisabled]}><Text style={styles.buttonText}>{title}</Text></Pressable>;
}

function ErrorText({ value }: { value: string }) {
  return value ? <Text style={styles.error}>{value}</Text> : null;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f7fb' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f7fb' },
  authScreen: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f5f7fb' },
  content: { flex: 1, paddingHorizontal: 18, paddingTop: 16 },
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, backgroundColor: '#fff' },
  brand: { color: '#172033', fontSize: 20, fontWeight: '800' },
  heading: { color: '#172033', fontSize: 24, fontWeight: '800', marginBottom: 8 },
  muted: { color: '#596579', fontSize: 14, lineHeight: 20 },
  hint: { color: '#657188', fontSize: 12, marginBottom: 10 },
  error: { color: '#b42318', marginVertical: 8 },
  link: { color: '#3157d5', fontWeight: '700', paddingVertical: 12 },
  tabs: { maxHeight: 58, borderTopWidth: 1, borderTopColor: '#dce2ed', backgroundColor: '#fff' },
  tabBar: { flexDirection: 'row', paddingBottom: 6 },
  tab: { minWidth: 86, alignItems: 'center', paddingVertical: 14, paddingHorizontal: 8 },
  tabText: { color: '#68748a', fontSize: 11, fontWeight: '600' },
  tabActive: { color: '#3157d5' },
  card: { backgroundColor: '#fff', borderColor: '#e0e6f0', borderWidth: 1, borderRadius: 14, padding: 16, marginVertical: 8 },
  cardTitle: { color: '#172033', fontWeight: '700', fontSize: 16, marginBottom: 5 },
  cardActions: { marginTop: 12 },
  field: { marginVertical: 7 },
  label: { color: '#38445a', fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#cbd3e1', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: '#fff', color: '#172033' },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  codeInput: { minHeight: 180, fontFamily: 'monospace' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 },
  button: { backgroundColor: '#3157d5', borderRadius: 10, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center', marginVertical: 4 },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: '#fff', fontWeight: '700' },
});
