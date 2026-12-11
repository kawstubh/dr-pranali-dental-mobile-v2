import React, { useEffect, useMemo, useState } from 'react';
import { LanguageProvider, LanguageSwitch, useTranslation } from './src/i18n';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as NativeText, TextInput as NativeTextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Image as ExpoImage } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { BRAND } from './src/brandConstants';
import { DENTAL_SERVICES, DENTAL_SERVICE_CATEGORIES } from './shared/dentalServices';
import { signInWithGoogle } from './src/auth/googleAuth';
import DateTimePicker from '@react-native-community/datetimepicker';
import { requestPublicAppointment } from './src/api/dentalApi';

// Production HTTPS API. The patient app does not require the phone and computer to share a Wi-Fi network.
const API_URL = 'https://dr-pranali-dental-api.onrender.com';

function Text({ children, ...props }) { const { t } = useTranslation(); return <NativeText {...props}>{React.Children.map(children, child => typeof child === 'string' ? t(child) : child)}</NativeText>; }
function TextInput(props) { const { t } = useTranslation(); return <NativeTextInput {...props} placeholder={t(props.placeholder)} />; }

const COLORS = {
  ...BRAND.colors,
  blue2: '#2B7DE9',
  bg: BRAND.colors.background,
  green: '#20B96B',
};

const SERVICE_IMAGES = {
  'checkup': require('./assets/services/checkup.jpg'),
  'scaling': require('./assets/services/scaling.jpg'),
  'whitening': require('./assets/services/whitening.jpg'),
  'filling': require('./assets/services/filling.jpg'),
  'rct': require('./assets/services/rct.jpg'),
  'crowns': require('./assets/services/crowns.jpg'),
  'implants': require('./assets/services/implants.jpg'),
  'extraction': require('./assets/services/extraction.jpg'),
  'braces': require('./assets/services/braces.jpg'),
  'aligners': require('./assets/services/aligners.jpg'),
  'dentures': require('./assets/services/dentures.jpg'),
  'veneers': require('./assets/services/veneers.jpg'),
  'gum-care': require('./assets/services/gum-care.jpg'),
  'kids': require('./assets/services/kids.jpg'),
  'emergency': require('./assets/services/emergency.jpg'),
  'sensitivity': require('./assets/services/sensitivity.jpg'),
  'sealants': require('./assets/services/sealants.jpg'),
  'hygiene': require('./assets/services/hygiene.jpg'),
  'smile-makeover': require('./assets/services/smile-makeover.jpg'),
  'tmj': require('./assets/services/tmj.jpg')
};

const services = DENTAL_SERVICES.map(({ name, description, icon, image }) => [name, description, icon, SERVICE_IMAGES[image]]);

const tabs = [
  ['Home', 'home'],
  ['Services', 'grid'],
  ['Appointment', 'calendar'],
  ['Gallery', 'image'],
  ['Contact', 'phone'],
];

function SafeImage({ source, style, resizeMode = 'cover', placeholder = '🦷' }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <View style={[style, styles.imageFallback]}><Text style={styles.imageFallbackText}>{placeholder}</Text></View>;
  }
  return <ExpoImage source={source} placeholder={require('./assets/patient-icon.png')} style={style} contentFit={resizeMode} transition={150} onError={() => setFailed(true)} />;
}

function WelcomeScreen({ onStart }) {
  const { width: windowWidth } = useWindowDimensions();
  const compactViewport = windowWidth <= 600;
  const contentWidth = compactViewport ? Math.max(280, Math.min(windowWidth - 48, 342)) : Math.min(windowWidth - 80, 560);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleMessage, setGoogleMessage] = useState('');

  const googleLogin = async () => {
    setGoogleBusy(true);
    setGoogleMessage('Connecting securely to your Google account…');
    fetch(`${API_URL}/health`).catch(() => null);
    try {
      await signInWithGoogle();
      setGoogleMessage('Signed in successfully. Opening your dental care home…');
      onStart();
    } catch (error) {
      const code = error?.code || error?.errorCode || error?.name;
      setGoogleMessage((code ? '[' + code + '] ' : '') + (error?.message || 'Google sign-in failed.'));
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.welcomeSafe}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={[styles.welcomeContent, { width: contentWidth, alignSelf: compactViewport ? "flex-start" : "center", marginLeft: compactViewport ? 24 : 0 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <LanguageSwitch />
        <View style={styles.loginBrand}>
          <SafeImage source={require('./assets/oralyn-official-logo.png')} style={styles.loginBrandLogo} resizeMode="contain" />
          <Text style={styles.loginBrandName}>Oralyn</Text>
          <Text style={styles.loginBrandClinic}>SMART DENTAL CARE FOR HEALTHIER SMILES</Text>
        </View>

        <Text style={styles.welcomeTitle}>Your Smile</Text>
        <Text style={styles.welcomeTitleBlue}>Our Care</Text>
        <Text style={styles.welcomeSub}>Easy appointments, personalised care and a healthier smile for you and your family.</Text>

        <View style={[styles.patientLoginCard, { width: contentWidth - 44 }]}>
          <Text style={styles.patientLoginHeading}>Sign in to Oralyn</Text>
          <Text style={styles.patientLoginCopy}>Continue with your account to book appointments, manage your profile and more.</Text>
          <Pressable disabled={googleBusy} onPress={googleLogin} style={[styles.googleButton, googleBusy && { opacity: 0.6 }]}>
            {googleBusy ? <ActivityIndicator color={COLORS.blue} /> : <><Text style={styles.googleMark}>G</Text><Text style={styles.googleButtonText}>Continue with Google</Text></>}
          </Pressable>
          {!!googleMessage && <Text accessibilityRole="alert" style={styles.googleMessage}>{googleMessage}</Text>}
          <View style={styles.loginDivider}><View style={styles.loginDividerLine}/><Text style={styles.loginDividerText}>OR</Text><View style={styles.loginDividerLine}/></View>
          <Pressable onPress={() => onStart()} style={styles.getStarted}>
            <Text style={styles.getStartedText}>Explore as a guest</Text>
            <View style={styles.arrowCircle}><Feather name="arrow-right" size={18} color="#FFFFFF" /></View>
          </Pressable>
          <Text style={styles.guestHint}>You can browse services and request an appointment without signing in.</Text>
        </View>

        <View style={[styles.patientTrustRow, { width: contentWidth - 12 }]}>
          <View style={styles.patientTrustItem}><Feather name="calendar" size={20} color={COLORS.blue} /><Text style={styles.patientTrustLabel}>Appointments</Text></View>
          <View style={styles.patientTrustItem}><Feather name="heart" size={20} color={COLORS.teal} /><Text style={styles.patientTrustLabel}>Care history</Text></View>
          <View style={styles.patientTrustItem}><Feather name="book-open" size={20} color={COLORS.blue} /><Text style={styles.patientTrustLabel}>Dental guidance</Text></View>
          <View style={styles.patientTrustItem}><Feather name="shield" size={20} color={COLORS.teal} /><Text style={styles.patientTrustLabel}>Secure care</Text></View>
        </View>
        <Pressable onPress={() => onStart('Services')} style={styles.exploreButton}>
          <Text style={styles.exploreText}>Browse dental services</Text><Feather name="arrow-right" size={16} color={COLORS.blue} />
        </Pressable>
        <Text style={styles.terms}>Secure sign-in • Your dental care journey, connected</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionButton({ label, icon, onPress, variant = 'primary' }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        variant === 'primary' ? styles.primaryButton : styles.secondaryButton,
        pressed && { opacity: 0.78 },
      ]}
    >
      <Feather name={icon} size={17} color={variant === 'primary' ? COLORS.white : COLORS.blue} />
      <Text style={[styles.actionText, variant === 'primary' && styles.whiteText]}>{label}</Text>
    </Pressable>
  );
}

function Feature({ icon, title, subtitle }) {
  return (
    <View style={styles.feature}>
      <Feather name={icon} size={20} color={COLORS.teal} />
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureSub}>{subtitle}</Text>
    </View>
  );
}

function ServiceCard({ name, desc, icon, image, onPress }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.serviceCard}>
      <SafeImage source={image} style={styles.servicePhoto} resizeMode="cover" placeholder="Dental care" />
      <Text style={styles.serviceName}>{name}</Text>
      <Text style={styles.serviceDesc}>{desc}</Text>
    </Pressable>
  );
}

function QuickAction({ icon, title, subtitle, onPress, tone = 'teal' }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.quickAction}>
      <View style={[styles.quickActionIcon, tone === 'blue' && styles.quickActionIconBlue, tone === 'gold' && styles.quickActionIconGold]}>
        <Feather name={icon} size={20} color={tone === 'gold' ? '#A57920' : tone === 'blue' ? COLORS.blue : COLORS.teal} />
      </View>
      <Text style={styles.quickActionTitle}>{title}</Text>
      <Text style={styles.quickActionSub}>{subtitle}</Text>
      <Feather name="arrow-up-right" size={14} color={COLORS.muted} style={styles.quickActionArrow} />
    </Pressable>
  );
}

function HomeScreen({ go, clinic }) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.homeDashTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.homeGreeting}>Hello there 👋</Text>
          <Text style={styles.homeGreetingSub}>Take care of your smile today!</Text>
        </View>
        <View style={styles.homeDashBrand}>
          <SafeImage source={require('./assets/oralyn-reference-mark.png')} style={styles.homeDashBrandMark} resizeMode="contain" placeholder="Oralyn" />
          <Text style={styles.homeDashBrandText}>Oralyn</Text>
        </View>
      </View>
      <View style={styles.homeDashHero}>
        <View style={styles.homeDashHeroCopy}>
          <Text style={styles.homeDashEyebrow}>SMART DENTAL CARE</Text>
          <Text style={styles.homeDashHeroTitle}>Your smile, our priority.</Text>
          <Text style={styles.homeDashHeroSub}>Simple steps to keep your family smiling. Book your next visit with ease.</Text>
          <ActionButton label="Book an appointment" icon="calendar" onPress={() => go('Appointment')} />
        </View>
        <SafeImage source={require('./assets/dr-pranali.jpg')} style={styles.homeDashHeroPhoto} resizeMode="cover" placeholder="Your dental care team" />
      </View>
      <View style={styles.sectionHeaderRow}>
        <Feather name="grid" size={19} color={COLORS.teal} />
        <Text style={styles.sectionTitle}>Quick access</Text>
      </View>
      <View style={styles.homeQuickGrid}>
        <QuickAction icon="calendar" title="Book Appointment" subtitle="Choose a convenient visit" onPress={() => go('Appointment')} />
        <QuickAction icon="heart" title="Our Services" subtitle="Explore dental care" onPress={() => go('Services')} tone="blue" />
        <QuickAction icon="image" title="Smile Gallery" subtitle="See clinic moments" onPress={() => go('Gallery')} tone="gold" />
        <QuickAction icon="message-circle" title="Clinic Support" subtitle="Call or message the team" onPress={() => go('Contact')} />
      </View>
      <View style={styles.homeContactCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.homeContactTitle}>Need help from the clinic?</Text>
          <Text style={styles.homeContactSub}>{clinic?.phone || 'Send an appointment request and the clinic will contact you.'}</Text>
        </View>
        {clinic?.phone_e164 && (
          <Pressable accessibilityRole="button" accessibilityLabel="Call clinic" onPress={() => Linking.openURL('tel:' + clinic.phone_e164)} style={styles.homeContactButton}>
            <Feather name="phone" size={14} color={COLORS.white} /><Text style={styles.homeContactButtonText}>Call</Text>
          </Pressable>
        )}
        {clinic?.whatsapp_phone && (
          <Pressable accessibilityRole="button" accessibilityLabel="WhatsApp clinic" onPress={() => Linking.openURL('https://wa.me/' + clinic.whatsapp_phone)} style={[styles.homeContactButton, styles.homeWhatsAppButton]}>
            <Feather name="message-circle" size={14} color={COLORS.white} /><Text style={styles.homeContactButtonText}>WhatsApp</Text>
          </Pressable>
        )}
      </View>
      <View style={styles.featureRow}>
        <Feature icon="award" title="Experienced" subtitle="Doctor" />
        <Feature icon="shield" title="Safe & hygienic" subtitle="Care" />
        <Feature icon="heart" title="Patient first" subtitle="Approach" />
        <Feature icon="activity" title="Modern" subtitle="Technology" />
      </View>
      <View style={styles.aboutCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionEyebrow}>ABOUT THE CLINIC</Text>
          <Text style={styles.sectionTitle}>Care that puts you first</Text>
          <Text style={styles.aboutText}>A patient-focused dental practice offering preventive, restorative and cosmetic dental care in a calm, comfortable environment.</Text>
        </View>
        <Feather name="heart" size={46} color={COLORS.teal} />
      </View>
      <View style={styles.sectionHeaderRow}>
        <Feather name="grid" size={20} color={COLORS.blue} />
        <Text style={styles.sectionTitle}>Our dental services</Text>
      </View>
      <View style={styles.servicesGrid}>
        {services.slice(0, 8).map(([name, desc, icon, image]) => (
          <ServiceCard key={name} name={name} desc={desc} icon={icon} image={image} onPress={() => go('Services')} />
        ))}
      </View>
      <Pressable onPress={() => go('Services')} style={styles.viewAll}>
        <Text style={styles.viewAllText}>View all dental services</Text>
        <Feather name="arrow-right" size={16} color={COLORS.blue} />
      </Pressable>
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const PATIENT_UPPER = ['18','17','16','15','14','13','12','11','21','22','23','24','25','26','27','28'];
const PATIENT_LOWER = ['48','47','46','45','44','43','42','41','31','32','33','34','35','36','37','38'];
const PATIENT_CHILD_UPPER = ['55','54','53','52','51','61','62','63','64','65'];
const PATIENT_CHILD_LOWER = ['85','84','83','82','81','71','72','73','74','75'];

function PatientTooth({ number, selected, upper, index, total, onPress }) {
  const curve = Math.abs((total - 1) / 2 - index);
  return (
    <Pressable onPress={onPress} style={[styles.pToothItem,{transform:[{translateY:curve*2.2*(upper?1:-1)}]}]}>
      <View style={[styles.pToothShape, selected && styles.pToothSelected]}>
        <View style={[styles.pToothCusp, selected && {backgroundColor:COLORS.blue}]} />
        <View style={[styles.pToothRoot, selected && {borderColor:COLORS.blue}]} />
      </View>
      <Text style={[styles.pToothNumber, selected && {color:COLORS.blue,fontWeight:'900'}]}>{number}</Text>
    </Pressable>
  );
}

function PatientDentalChart() {
  const [arch,setArch]=useState('adult');
  const [selected,setSelected]=useState('46');
  const upper=arch==='adult'?PATIENT_UPPER:PATIENT_CHILD_UPPER;
  const lower=arch==='adult'?PATIENT_LOWER:PATIENT_CHILD_LOWER;
  return (
    <View style={styles.pChartCard}>
      <View style={styles.pChartHeader}>
        <View style={{flex:1}}>
          <Text style={styles.pChartEyebrow}>MY ORAL HEALTH</Text>
          <Text style={styles.pChartTitle}>Dental chart</Text>
          <Text style={styles.pChartSub}>Tap a tooth to view its recorded status.</Text>
        </View>
        <View style={styles.pChartBadge}><Text style={styles.pChartBadgeText}>LIVE</Text></View>
      </View>
      <View style={styles.pArchSwitch}>
        <Pressable onPress={()=>setArch('adult')} style={[styles.pArchOption,arch==='adult'&&styles.pArchActive]}><Text style={[styles.pArchText,arch==='adult'&&styles.pArchTextActive]}>Adult</Text></Pressable>
        <Pressable onPress={()=>setArch('child')} style={[styles.pArchOption,arch==='child'&&styles.pArchActive]}><Text style={[styles.pArchText,arch==='child'&&styles.pArchTextActive]}>Children</Text></Pressable>
      </View>
      <View style={styles.pMouth}>
        <Text style={styles.pSide}>RIGHT</Text>
        <View style={styles.pTeethRow}>{upper.map((n,i)=><PatientTooth key={n} number={n} selected={selected===n} upper index={i} total={upper.length} onPress={()=>setSelected(n)}/>)}</View>
        <View style={styles.pMouthCenter}><View style={styles.pMouthLine}/><Text style={styles.pMouthHint}>UPPER</Text></View>
        <View style={styles.pTeethRow}>{lower.map((n,i)=><PatientTooth key={n} number={n} selected={selected===n} index={i} total={lower.length} onPress={()=>setSelected(n)}/>)}</View>
        <Text style={styles.pSide}>LEFT</Text>
      </View>
      <View style={styles.pSelected}>
        <View style={styles.pSelectedIcon}><Text style={styles.pSelectedIconText}>{selected}</Text></View>
        <View style={{flex:1}}><Text style={styles.pSelectedTitle}>Tooth {selected}</Text><Text style={styles.pSelectedSub}>Tap to view treatment history when available.</Text></View>
      </View>
    </View>
  );
}

function ServicesScreen({ onBook }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedService, setSelectedService] = useState(null);
  const visibleServices = DENTAL_SERVICES.map(service => ({ ...service, image: SERVICE_IMAGES[service.image] })).filter(service =>
    (category === 'All' || service.category === category) &&
    (service.name + ' ' + service.description + ' ' + service.category).toLowerCase().includes(query.trim().toLowerCase())
  );
  if (selectedService) {
    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Pressable onPress={() => setSelectedService(null)} style={styles.viewAll}><Text style={styles.viewAllText}>‹ All services</Text></Pressable>
        <View style={styles.serviceDetailCard}>
          <SafeImage source={selectedService.image} style={styles.serviceDetailPhoto} resizeMode="cover" placeholder="Dental service" />
          <Text style={styles.pageTitle}>{selectedService.name}</Text>
          <Text style={styles.pageSub}>{selectedService.description}</Text>
          <Text style={styles.serviceCategoryLabel}>{selectedService.category}</Text>
          <Text style={styles.serviceDetailNote}>Your dentist will confirm the appropriate treatment after an examination.</Text>
          <Pressable onPress={() => onBook(selectedService.name)} style={styles.submitButton}><Text style={styles.submitText}>Book this service</Text></Pressable>
        </View>
      </ScrollView>
    );
  }
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
      <Text style={styles.pageTitle}>Dental Services</Text>
      <Text style={styles.pageSub}>Explore care options and choose a reason for your visit.</Text>
      <TextInput value={query} onChangeText={setQuery} placeholder="Search dental services…" placeholderTextColor="#91A1B0" style={styles.input} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:12}}>
        {DENTAL_SERVICE_CATEGORIES.map(item => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip,category===item&&styles.chipActive]}><Text style={[styles.chipText,category===item&&styles.chipTextActive]}>{item}</Text></Pressable>)}
      </ScrollView>
      <View style={styles.servicesGrid}>
        {visibleServices.map(service => <ServiceCard key={service.id} name={service.name} desc={service.description} icon={service.icon} image={service.image} onPress={() => setSelectedService(service)} />)}
      </View>
      {visibleServices.length===0 && <Text style={styles.pageSub}>No services match that search.</Text>}
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

function AppointmentScreen({ initialReason, clinic }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [reason, setReason] = useState(initialReason || '');
  useEffect(() => { if (initialReason) setReason(initialReason); }, [initialReason]);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const submit = async () => {
    setFeedback(null);
    if (!name.trim() || !phone.trim() || !date.trim() || !time.trim()) {
      setFeedback({ type: 'error', title: 'Missing details', message: 'Please enter your name, phone, preferred date and time.' });
      return;
    }
    setSending(true);
    try {
      const parts = date.split('/');
      const t = time.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
      if (parts.length !== 3 || !t) throw new Error('Invalid date/time');

      let hour = Number(t[1]);
      const minute = Number(t[2] || '00');
      const ampm = (t[3] || '').toUpperCase();
      if (ampm === 'PM' && hour !== 12) hour += 12;
      if (ampm === 'AM' && hour === 12) hour = 0;

      const startsAt =
        parts[2] + '-' + parts[1].padStart(2, '0') + '-' + parts[0].padStart(2, '0') +
        'T' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ':00+05:30';

      await requestPublicAppointment({
        name: name.trim(),
        phone: phone.trim(),
        starts_at: startsAt,
        treatment_type: reason.trim() || 'Dental consultation',
        note: note.trim() || null,
      });
      setFeedback({ type: 'success', title: 'Appointment requested', message: 'Your request has been sent to the clinic. The clinic will contact you to confirm the appointment.' });
      setName(''); setPhone(''); setDate(''); setTime(''); setReason(''); setNote('');
    } catch {
      setFeedback({ type: 'error', title: 'Connection problem', message: 'The clinic appointment service could not be reached right now.' + (clinic?.phone ? ' Please call ' + clinic.phone + ' for assistance.' : ' Please try again later.') });
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.pageTitle}>Book Appointment</Text>
      <Text style={styles.pageSub}>Choose your preferred slot. The clinic will confirm your appointment.</Text>
      <View style={styles.formCard}>
        <Field label="Full Name" value={name} onChangeText={setName} placeholder="Enter your full name" />
        <Field label="Phone Number" value={phone} onChangeText={setPhone} placeholder="10-digit mobile number" keyboardType="phone-pad" />
        <Text style={styles.fieldLabel}>Preferred Date</Text>
        <Pressable onPress={() => setShowDatePicker(true)} style={styles.input}>
          <Text style={{ color: date ? COLORS.text : '#91A1B0', fontSize: 15 }}>{date || 'Select date'}</Text>
        </Pressable>
        {showDatePicker && (
          <DateTimePicker
            value={date ? (() => { const [d, m, y] = date.split('/').map(Number); return new Date(y, m - 1, d); })() : new Date()}
            mode="date"
            minimumDate={new Date()}
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) {
                const d = String(selectedDate.getDate()).padStart(2, '0');
                const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
                setDate(`${d}/${m}/${selectedDate.getFullYear()}`);
              }
            }}
          />
        )}
        <Text style={styles.fieldLabel}>Preferred Time</Text>
        <Pressable onPress={() => setShowTimePicker(true)} style={styles.input}>
          <Text style={{ color: time ? COLORS.text : '#91A1B0', fontSize: 15 }}>{time || 'Select time'}</Text>
        </Pressable>
        {showTimePicker && (
          <DateTimePicker
            value={(() => {
              const m = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
              if (!m) return new Date();
              let h = Number(m[1]);
              const min = Number(m[2]);
              const ap = m[3].toUpperCase();
              if (ap === 'PM' && h !== 12) h += 12;
              if (ap === 'AM' && h === 12) h = 0;
              const d = new Date();
              d.setHours(h, min, 0, 0);
              return d;
            })()}
            mode="time"
            is24Hour={false}
            onChange={(event, selectedTime) => {
              setShowTimePicker(false);
              if (selectedTime) {
                let h = selectedTime.getHours();
                const min = String(selectedTime.getMinutes()).padStart(2, '0');
                const ap = h >= 12 ? 'PM' : 'AM';
                h = h % 12 || 12;
                setTime(`${h}:${min} ${ap}`);
              }
            }}
          />
        )}
        <Text style={styles.fieldLabel}>Reason for Visit</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 10 }}>
          {services.map(([service]) => (
            <Pressable key={service} onPress={() => setReason(service)} style={[styles.chip, reason === service && styles.chipActive]}>
              <Text style={[styles.chipText, reason === service && styles.chipTextActive]}>{service}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Field label="Additional Message" value={note} onChangeText={setNote} placeholder="Tell us anything important" multiline />
        <Pressable disabled={sending} onPress={submit} style={({ pressed }) => [styles.submitButton, pressed && { opacity: 0.8 }, sending && { opacity: 0.55 }]}>
          <Text style={styles.submitText}>{sending ? 'Sending…' : 'Submit Appointment Request'}</Text>
        </Pressable>
        <Text style={styles.formNote}>{clinic?.phone ? 'Or call ' + clinic.phone + ' for immediate assistance.' : 'For assistance, use the Contact tab.'}</Text>
        {feedback && (
          <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.feedbackCard, feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError]}>
            <Text style={styles.feedbackTitle}>{feedback.title}</Text>
            <Text style={styles.feedbackMessage}>{feedback.message}</Text>
          </View>
        )}
      </View>
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

function Field({ label, value, onChangeText, placeholder, keyboardType, multiline }) {
  return (
    <View>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#91A1B0"
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.input, multiline && { minHeight: 90, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

function GalleryScreen() {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.pageTitle}>Gallery</Text>
      <Text style={styles.pageSub}>A glimpse of Dr. Pranali and the clinic experience.</Text>
      <View style={styles.galleryCard}>
        <SafeImage source={require('./assets/dr-pranali.jpg')} style={styles.galleryImage} placeholder="Dental care team" />
        <Text style={styles.galleryTitle}>Dr. Pranali – BDS Dental Surgeon</Text>
        <Text style={styles.gallerySub}>Patient-focused dental care with a gentle approach.</Text>
      </View>
      <View style={styles.galleryPlaceholder}>
        <Text style={styles.galleryPlaceholderIcon}>＋</Text>
        <Text style={styles.galleryTitle}>Clinic photos can be added here</Text>
        <Text style={styles.gallerySub}>We can replace these cards with real clinic, treatment and before/after images.</Text>
      </View>
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

function ContactScreen({ clinic }) {
  const openMaps = () => Linking.openURL('https://www.google.com/maps/search/?api=1&query=Taloja%20Navi%20Mumbai');
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.pageTitle}>Contact Clinic</Text>
      <Text style={styles.pageSub}>We are here to help you with your dental care.</Text>
      <View style={styles.contactCard}>
        <Text style={styles.contactLabel}>{clinic?.name || 'Dr. Pranali Dental Clinic'}</Text>
        <Text style={styles.contactDegree}>BDS – Dental Surgeon</Text>
        <View style={styles.contactLine}><Text style={styles.contactIcon}>⌖</Text><Text style={styles.contactText}>{clinic?.address || 'Taloja, Navi Mumbai'}</Text></View>
        <View style={styles.contactLine}><Text style={styles.contactIcon}>◷</Text><Text style={styles.contactText}>Monday – Sunday{`\n`}10:00 AM – 9:00 PM{`\n`}By Appointment Only</Text></View>
        {clinic?.phone_e164 && <ActionButton label="Call Clinic" icon="phone" onPress={() => Linking.openURL('tel:' + clinic.phone_e164)} variant="primary" />}
        {clinic?.whatsapp_phone && <ActionButton label="WhatsApp Clinic" icon="message-circle" variant="secondary" onPress={() => Linking.openURL('https://wa.me/' + clinic.whatsapp_phone)} />}
        {!clinic?.phone_e164 && !clinic?.whatsapp_phone && <Text style={styles.formNote}>Call and WhatsApp details are not configured yet. Use the appointment request form to contact the clinic.</Text>}
        <Pressable onPress={openMaps} style={styles.mapButton}><Text style={styles.mapButtonText}>Open Location in Google Maps</Text></Pressable>
      </View>
      <View style={styles.infoCard}><Text style={styles.infoTitle}>Emergency Dental Care</Text><Text style={styles.aboutText}>For urgent dental pain, swelling, bleeding or a dental injury, call the clinic directly so we can guide you on the next step.</Text></View>
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

function AppContent() {
  const [started, setStarted] = useState(false);
  const [tab, setTab] = useState('Home');
  const [selectedServiceReason, setSelectedServiceReason] = useState('');
  const [clinic] = useState({ name: 'Dr. Pranali Dental Clinic', address: 'Taloja, Navi Mumbai' });
  // Hooks must run in the same order on every render, including the Welcome screen.
  const screen = useMemo(() => {
    if (tab === 'Services') return <ServicesScreen onBook={(name) => { setSelectedServiceReason(name); setTab('Appointment'); }} />;
    if (tab === 'Appointment') return <AppointmentScreen initialReason={selectedServiceReason} clinic={clinic} />;
    if (tab === 'Gallery') return <GalleryScreen />;
    if (tab === 'Contact') return <ContactScreen clinic={clinic} />;
    return <HomeScreen go={setTab} clinic={clinic} />;
  }, [tab, selectedServiceReason, clinic]);

  if (!started) return <WelcomeScreen onStart={(nextTab) => { setStarted(true); if (nextTab) setTab(nextTab); }} />;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>{BRAND.name}</Text>
          <Text style={styles.headerSub}>{BRAND.tagline}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Clinic information" onPress={() => setTab('Contact')} style={styles.settings}><Feather name="settings" size={18} color={COLORS.navy} /></Pressable>
      </View>
      <View style={styles.body}>{screen}</View>
      <View style={styles.bottomNav}>
        {tabs.map(([name, icon]) => {
          const active = tab === name;
          return (
            <Pressable key={name} onPress={() => setTab(name)} style={styles.tab}>
              <Feather name={icon} size={18} color={active ? COLORS.blue : COLORS.muted} />
              <Text style={[styles.tabLabel, active && styles.tabActive]}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  imageFallback:{backgroundColor:'#EAF5FF',alignItems:'center',justifyContent:'center',overflow:'hidden'},
  imageFallbackText:{fontSize:30,color:'#0B477A'},
  loginBrand:{alignItems:'center',alignSelf:'stretch',width:'auto',marginTop:8,marginBottom:10},
  loginBrandLogo:{width:'100%',maxWidth:320,height:134,alignSelf:'center'},
  loginBrandName:{display:'none'},
  loginBrandClinic:{fontSize:8,fontWeight:'900',letterSpacing:1.3,color:'#0B477A',marginTop:2,textAlign:'center',maxWidth:'100%'},
  patientLoginCard:{alignSelf:'center',backgroundColor:'#FFFFFF',borderRadius:28,borderWidth:1,borderColor:'#D5EAF6',padding:22,marginTop:22,shadowColor:'#0C3B82',shadowOpacity:0.11,shadowRadius:22,elevation:5},
  patientLoginHeading:{fontSize:24,fontWeight:'900',color:'#0C3B82',textAlign:'center'},
  patientLoginCopy:{fontSize:13,color:'#58748A',textAlign:'center',lineHeight:19,marginTop:6,marginBottom:18},
  googleMark:{fontSize:22,fontWeight:'900',color:'#4285F4',marginRight:10},
  loginDivider:{flexDirection:'row',alignItems:'center',gap:10,marginVertical:12},
  loginDividerLine:{height:1,backgroundColor:'#DCEAF4',flex:1},
  loginDividerText:{fontSize:10,fontWeight:'800',color:'#9AA9B7'},
  guestHint:{fontSize:10.5,lineHeight:16,color:'#7C8B99',textAlign:'center',marginTop:10},
  patientTrustRow:{alignSelf:'center',flexDirection:'row',justifyContent:'space-between',marginTop:20,paddingVertical:14,paddingHorizontal:6,backgroundColor:'#EAF8FC',borderRadius:18,borderWidth:1,borderColor:'#D4F1F1'},
  patientTrustItem:{flex:1,alignItems:'center',gap:5},
  patientTrustIcon:{fontSize:22,color:'#0B477A'},
  patientTrustLabel:{fontSize:9.5,fontWeight:'800',color:'#082B4F',textAlign:'center'},

  welcomeSafe:{flex:1,backgroundColor:'#EAF6FF'},
  welcomeContent:{flexGrow:1,maxWidth:560,alignSelf:'center',paddingHorizontal:0,paddingTop:18,paddingBottom:28,alignItems:'center',justifyContent:'center'},
  welcomeTop:{width:'100%',flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  brandBadge:{flexDirection:'row',alignItems:'center',gap:9},
  brandBadgeLogo:{width:42,height:42},
  welcomeBrand:{fontSize:17,fontWeight:'900',color:COLORS.navy},
  welcomeClinic:{fontSize:8.5,fontWeight:'900',letterSpacing:2,color:COLORS.blue,marginTop:1},
  skipButton:{paddingHorizontal:13,paddingVertical:8,borderRadius:18,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#DDEAF5'},
  skipText:{fontSize:12,fontWeight:'800',color:'#657789'},
  welcomeTitle:{fontSize:32,lineHeight:38,fontWeight:'900',color:'#0C3B82',marginTop:18,textAlign:'center',letterSpacing:-0.8},
  welcomeTitleBlue:{fontSize:32,lineHeight:38,fontWeight:'900',color:'#00AEB8',textAlign:'center',letterSpacing:-0.8},
  welcomeSub:{fontSize:14,color:'#48647C',lineHeight:21,textAlign:'center',marginTop:10,maxWidth:330},
  logoStage:{width:'100%',height:300,alignItems:'center',justifyContent:'flex-end',marginTop:3,position:'relative'},
  logoGlow:{position:'absolute',width:245,height:245,borderRadius:125,backgroundColor:'#DDF5F4',top:30,opacity:0.8},
  hero3dLogo:{width:270,height:270,zIndex:2},
  logoPedestal:{position:'absolute',bottom:18,width:220,height:22,borderRadius:14,backgroundColor:'#D6F0EF',borderWidth:1,borderColor:'#A8E3E0',shadowOpacity:0.12,shadowRadius:12,elevation:5},
  logoPedestalGlow:{position:'absolute',left:18,right:18,top:5,height:5,borderRadius:4,backgroundColor:'#00C6C8',opacity:0.75},
  googleButton:{width:'100%',minHeight:52,borderRadius:15,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#D6E2EE',alignItems:'center',justifyContent:'center',flexDirection:'row',marginBottom:8},
  googleButtonText:{color:'#18334D',fontSize:14,fontWeight:'900'},
  googleMessage:{fontSize:11,color:'#6B7D8F',textAlign:'center',marginBottom:8,lineHeight:16},
  getStarted:{width:'100%',height:54,borderRadius:15,backgroundColor:'#0A84E8',flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingLeft:18,paddingRight:6,shadowOpacity:0.12,shadowRadius:10,elevation:3},
  getStartedText:{color:'#FFFFFF',fontSize:15,fontWeight:'900',marginLeft:0},
  arrowCircle:{width:42,height:42,borderRadius:13,backgroundColor:'#00C6C8',alignItems:'center',justifyContent:'center'},
  arrowText:{fontSize:22,fontWeight:'900',color:'#FFFFFF'},
  exploreButton:{flexDirection:'row',alignItems:'center',gap:7,paddingVertical:14},
  exploreText:{fontSize:13,fontWeight:'800',color:'#18334D'},
  exploreArrow:{fontSize:16,color:'#0B477A'},
  welcomeTrust:{width:'100%',backgroundColor:'#FFFFFF',borderRadius:18,paddingVertical:13,paddingHorizontal:8,flexDirection:'row',alignItems:'center',justifyContent:'space-around',borderWidth:1,borderColor:'#E3EDF5',marginTop:5},
  trustNumber:{fontSize:16,fontWeight:'900',color:'#0B477A',textAlign:'center'},
  trustLabel:{fontSize:8.5,fontWeight:'700',color:'#657789',textAlign:'center',marginTop:2},
  trustDivider:{width:1,height:28,backgroundColor:'#E5EDF4'},
  terms:{fontSize:9.5,color:'#58748A',textAlign:'center',lineHeight:15,marginTop:14},
  termsBlue:{fontSize:9.5,color:'#0B477A',fontWeight:'800',textAlign:'center',marginTop:2},

  safe: { flex: 1, backgroundColor: COLORS.bg },
  body: { flex: 1 },
  header: { backgroundColor: COLORS.white, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#E7EEF5', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { color: COLORS.navy, fontSize: 21, fontWeight: '900', letterSpacing: 0.1 },
  headerSub: { color: COLORS.muted, fontSize: 12.5, marginTop: 3, fontWeight: '600' },
  settings: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#EAF4FF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#D6E8F7' },
  settingsText: { fontSize: 21, color: COLORS.blue },
  scrollContent: { padding: 16, paddingBottom: 24 },
  hero: { backgroundColor: COLORS.pale, borderRadius: 26, padding: 15, flexDirection: 'row', gap: 13, marginBottom: 14, borderWidth: 1, borderColor: '#DCECF9' },
  profileColumn: { width: '39%', alignItems: 'center' },
  profileImage: { width: 118, height: 118, borderRadius: 59, borderWidth: 4, borderColor: COLORS.white, marginTop: 8 },
  bdsBadge: { marginTop: -7, backgroundColor: COLORS.blue, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 2, borderColor: COLORS.white },
  bdsText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  doctorName: { color: COLORS.navy, fontWeight: '900', fontSize: 21, marginTop: 5 },
  degree: { color: COLORS.text, fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 3 },
  divider: { height: 1, backgroundColor: '#D6E5F4', width: '95%', marginVertical: 10 },
  smallInfo: { color: COLORS.text, fontSize: 11.5, lineHeight: 18, textAlign: 'center', marginTop: 2 },
  byAppointment: { color: COLORS.muted, fontSize: 11, textAlign: 'center', marginTop: 2 },
  heroCopy: { flex: 1, paddingTop: 8 },
  brandLine: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 9 },
  tooth: { fontSize: 22, color: COLORS.blue },
  brand: { color: COLORS.blue, fontSize: 16, fontWeight: '800' },
  heroTitle: { color: '#0B2E4F', fontSize: 27, lineHeight: 31, fontWeight: '900' },
  heroBlue: { color: COLORS.blue },
  heroSub: { color: '#5E7080', fontSize: 12.5, lineHeight: 18, marginTop: 10, marginBottom: 6 },
  actionButton: { minHeight: 46, borderRadius: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, marginTop: 8, borderWidth: 1 },
  primaryButton: { backgroundColor: COLORS.blue, borderColor: COLORS.blue },
  secondaryButton: { backgroundColor: COLORS.white, borderColor: '#CFE0F1' },
  actionIcon: { fontSize: 20, color: COLORS.blue, marginRight: 8 },
  actionText: { color: COLORS.blue, fontWeight: '800', fontSize: 14 },
  whiteText: { color: COLORS.white },
  featureRow: { backgroundColor: COLORS.white, borderRadius: 18, flexDirection: 'row', paddingVertical: 12, marginBottom: 14, borderWidth: 1, borderColor: '#E8EFF6' },
  feature: { flex: 1, alignItems: 'center', paddingHorizontal: 3, borderRightWidth: 1, borderRightColor: '#EDF1F5' },
  featureIcon: { color: COLORS.blue, fontSize: 25, height: 31 },
  featureTitle: { color: COLORS.navy, fontSize: 10.5, fontWeight: '800', textAlign: 'center', marginTop: 2 },
  featureSub: { color: COLORS.navy, fontSize: 10.5, textAlign: 'center' },
  aboutCard: { backgroundColor: COLORS.white, borderRadius: 18, padding: 18, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E8EFF6', marginBottom: 16 },
  sectionTitle: { color: COLORS.navy, fontSize: 22, fontWeight: '900' },
  aboutText: { color: COLORS.muted, fontSize: 14, lineHeight: 22, marginTop: 9 },
  aboutTooth: { fontSize: 62, color: COLORS.blue, marginLeft: 8 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  sectionTooth: { color: COLORS.blue, fontSize: 24 },
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  serviceCard: { width: '48.3%', backgroundColor: COLORS.white, borderRadius: 16, padding: 13, minHeight: 132, marginBottom: 10, borderWidth: 1, borderColor: '#E2EBF3', shadowOpacity: 0.025, shadowRadius: 7, elevation: 1 },
  serviceIconWrap: { width: 33, height: 33, borderRadius: 10, backgroundColor: '#F0F7FF', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  servicePhoto: { width: '100%', height: 210, borderRadius: 14, marginBottom: 12, backgroundColor: '#E8F6FF' },
  serviceIcon: { color: COLORS.blue, fontSize: 20 },
  serviceName: { color: COLORS.navy, fontSize: 13.5, fontWeight: '800', lineHeight: 18 },
  serviceDesc: { color: COLORS.muted, fontSize: 11.5, lineHeight: 16, marginTop: 5 },
  viewAll: { backgroundColor: '#E8F4FF', borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 2, borderWidth: 1, borderColor: '#D6E9F8' },
  viewAllText: { color: COLORS.blue, fontWeight: '800' },
  pageTitle: { color: COLORS.navy, fontSize: 28, fontWeight: '900', marginTop: 4, letterSpacing: -0.3 },
  serviceDetailCard:{backgroundColor:COLORS.white,borderRadius:22,padding:20,borderWidth:1,borderColor:COLORS.border,marginTop:14},
  serviceDetailIcon:{width:76,height:76,borderRadius:22,backgroundColor:COLORS.pale,alignItems:'center',justifyContent:'center',marginBottom:12},
  serviceDetailPhoto:{width:'100%',height:260,borderRadius:17,marginBottom:14,backgroundColor:'#E8F6FF'},
  serviceDetailIconText:{fontSize:42},
  serviceCategoryLabel:{alignSelf:'flex-start',backgroundColor:COLORS.pale,color:COLORS.navy,borderRadius:12,paddingHorizontal:12,paddingVertical:6,fontWeight:'800',overflow:'hidden'},
  serviceDetailNote:{color:COLORS.muted,fontSize:13,lineHeight:19,marginTop:12},
  pageSub: { color: COLORS.muted, fontSize: 15, lineHeight: 22, marginTop: 5, marginBottom: 15 },
  formCard: { backgroundColor: COLORS.white, borderRadius: 20, padding: 17, borderWidth: 1, borderColor: '#E2EBF3', shadowOpacity: 0.03, shadowRadius: 8, elevation: 1 },
  fieldLabel: { color: COLORS.navy, fontSize: 13, fontWeight: '800', marginBottom: 6, marginTop: 10 },
  input: { backgroundColor: '#F9FBFD', borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 13, paddingVertical: Platform.OS === 'ios' ? 13 : 10, color: COLORS.text, fontSize: 15 },
  chip: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: COLORS.white },
  chipActive: { backgroundColor: COLORS.blue, borderColor: COLORS.blue },
  chipText: { color: COLORS.navy, fontSize: 11.5, fontWeight: '700' },
  chipTextActive: { color: COLORS.white },
  submitButton: { backgroundColor: COLORS.blue, borderRadius: 14, padding: 15, alignItems: 'center', marginTop: 15, shadowOpacity: 0.12, shadowRadius: 8, elevation: 2 },
  submitText: { color: COLORS.white, fontSize: 15, fontWeight: '800' },
  formNote: { color: COLORS.muted, textAlign: 'center', fontSize: 12, marginTop: 11 },
  feedbackCard: { borderRadius: 12, padding: 12, marginTop: 12, borderWidth: 1 },
  feedbackSuccess: { backgroundColor: '#EFFAF4', borderColor: '#B9E6C9' },
  feedbackError: { backgroundColor: '#FFF3F1', borderColor: '#F4C5BF' },
  feedbackTitle: { color: COLORS.navy, fontSize: 13, fontWeight: '900' },
  feedbackMessage: { color: COLORS.text, fontSize: 12, lineHeight: 18, marginTop: 3 },
  galleryCard: { backgroundColor: COLORS.white, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: '#E5EDF5' },
  galleryImage: { width: '100%', height: 330, borderRadius: 14, resizeMode: 'cover' },
  galleryTitle: { color: COLORS.navy, fontSize: 17, fontWeight: '800', marginTop: 10 },
  gallerySub: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 4 },
  galleryPlaceholder: { backgroundColor: '#EEF7FF', borderRadius: 18, padding: 25, alignItems: 'center', marginTop: 12, borderWidth: 1, borderColor: '#D8EAF9' },
  galleryPlaceholderIcon: { fontSize: 40, color: COLORS.blue },
  contactCard: { backgroundColor: COLORS.white, borderRadius: 18, padding: 18, borderWidth: 1, borderColor: '#E5EDF5' },
  contactLabel: { color: COLORS.navy, fontSize: 23, fontWeight: '900' },
  contactDegree: { color: COLORS.blue, fontWeight: '800', fontSize: 14, marginTop: 3, marginBottom: 14 },
  contactLine: { flexDirection: 'row', marginTop: 12, alignItems: 'flex-start' },
  contactIcon: { color: COLORS.blue, fontSize: 21, width: 30 },
  contactText: { color: COLORS.text, fontSize: 14, lineHeight: 21, flex: 1 },
  mapButton: { marginTop: 10, backgroundColor: '#EAF4FF', padding: 14, borderRadius: 13, alignItems: 'center' },
  mapButtonText: { color: COLORS.blue, fontWeight: '800' },
  infoCard: { backgroundColor: COLORS.pale, borderRadius: 18, padding: 18, marginTop: 12 },
  infoTitle: { color: COLORS.navy, fontSize: 18, fontWeight: '900' },
  bottomNav: { height: 70, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: '#E1EAF2', flexDirection: 'row', paddingBottom: 4 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabIcon: { color: '#718090', fontSize: 23, lineHeight: 27 },
  tabLabel: { color: '#718090', fontSize: 10.5, marginTop: 2, fontWeight: '700' },
  tabActive: { color: COLORS.blue },
  pChartCard:{backgroundColor:COLORS.white,borderRadius:20,padding:15,borderWidth:1,borderColor:'#E1EAF2',marginBottom:15},
  pChartHeader:{flexDirection:'row',alignItems:'center'},pChartEyebrow:{fontSize:9,fontWeight:'900',letterSpacing:1.1,color:COLORS.blue},pChartTitle:{fontSize:23,fontWeight:'900',color:COLORS.navy,marginTop:2},pChartSub:{fontSize:11,color:COLORS.muted,marginTop:3},pChartBadge:{backgroundColor:'#E7F8EF',paddingHorizontal:8,paddingVertical:5,borderRadius:9},pChartBadgeText:{fontSize:8,fontWeight:'900',color:'#16824D'},
  pArchSwitch:{flexDirection:'row',borderWidth:1,borderColor:'#E4D3A0',borderRadius:10,overflow:'hidden',marginTop:13},pArchOption:{flex:1,paddingVertical:8,alignItems:'center'},pArchActive:{backgroundColor:'#F4C24A'},pArchText:{fontSize:12,fontWeight:'800',color:'#D5A63A'},pArchTextActive:{color:COLORS.white},
  pMouth:{marginTop:14,paddingVertical:7,backgroundColor:'#FCFCFD',borderRadius:16,borderWidth:1,borderColor:'#EEF1F4',alignItems:'center'},pSide:{fontSize:7,fontWeight:'900',letterSpacing:1.2,color:'#B7C0C9',marginVertical:3},pTeethRow:{flexDirection:'row',alignItems:'center',justifyContent:'center'},pToothItem:{width:18,alignItems:'center',marginHorizontal:1},pToothShape:{width:17,height:28,borderWidth:1.2,borderColor:'#C8D0D8',backgroundColor:'#F4F6F8',borderRadius:10,alignItems:'center'},pToothSelected:{backgroundColor:'#EAF4FF',borderColor:COLORS.blue,borderWidth:1.7},pToothCusp:{width:5,height:5,borderRadius:3,backgroundColor:'#B9C3CC',marginTop:5},pToothRoot:{position:'absolute',width:5,height:7,top:21,borderLeftWidth:1,borderRightWidth:1,borderBottomWidth:1,borderColor:'#B9C3CC',borderBottomLeftRadius:4,borderBottomRightRadius:4},pToothNumber:{fontSize:7,color:'#A6AFB8',marginTop:3},pMouthCenter:{height:24,alignItems:'center',justifyContent:'center'},pMouthLine:{width:115,height:1,backgroundColor:'#EEF1F4'},pMouthHint:{fontSize:7,color:'#C2C9D0',letterSpacing:1,marginTop:2},
  pSelected:{flexDirection:'row',alignItems:'center',backgroundColor:'#F7FAFD',borderRadius:12,padding:9,marginTop:10,borderWidth:1,borderColor:'#E4EDF5'},pSelectedIcon:{width:36,height:36,borderRadius:10,backgroundColor:'#EAF4FF',alignItems:'center',justifyContent:'center'},pSelectedIconText:{fontSize:11,fontWeight:'900',color:COLORS.blue},pSelectedTitle:{fontSize:13,fontWeight:'900',color:COLORS.navy},pSelectedSub:{fontSize:10,color:COLORS.muted,marginTop:2},
  homeContactCard:{backgroundColor:COLORS.white,borderRadius:18,padding:14,flexDirection:'row',alignItems:'center',gap:7,borderWidth:1,borderColor:'#D7E8F6',marginBottom:14},
  homeContactTitle:{fontSize:14,fontWeight:'900',color:COLORS.navy},
  homeContactSub:{fontSize:11.5,color:COLORS.muted,marginTop:3},
  homeContactButton:{paddingHorizontal:11,paddingVertical:10,borderRadius:11,backgroundColor:COLORS.blue},
  homeWhatsAppButton:{backgroundColor:'#25D366'},
  homeContactButtonText:{fontSize:10.5,fontWeight:'900',color:COLORS.white},
  homeDashTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,marginBottom:18},
  homeGreeting:{fontSize:23,fontWeight:'900',letterSpacing:-0.6,color:COLORS.navy},
  homeGreetingSub:{fontSize:12,color:COLORS.muted,marginTop:3},
  homeDashBrand:{flexDirection:'row',alignItems:'center',gap:6},
  homeDashBrandMark:{width:38,height:38},
  homeDashBrandText:{fontSize:18,fontWeight:'900',color:COLORS.navy},
  homeDashHero:{minHeight:196,flexDirection:'row',alignItems:'center',overflow:'hidden',borderRadius:22,backgroundColor:'#0A8E9C',marginBottom:23},
  homeDashHeroCopy:{flex:1,padding:18},
  homeDashEyebrow:{fontSize:8,fontWeight:'900',letterSpacing:1.5,color:'#BDF8F3',marginBottom:8},
  homeDashHeroTitle:{fontSize:21,lineHeight:26,fontWeight:'900',color:'#FFFFFF',maxWidth:210},
  homeDashHeroSub:{fontSize:11,lineHeight:16,color:'#E8FFFF',marginTop:7,marginBottom:12,maxWidth:210},
  homeDashHeroPhoto:{width:112,height:196,opacity:.96},
  homeQuickGrid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:10,marginBottom:18},
  quickAction:{width:'48%',minHeight:124,backgroundColor:'#FFFFFF',borderRadius:17,borderWidth:1,borderColor:'#DCEBED',padding:13,position:'relative'},
  quickActionIcon:{width:37,height:37,borderRadius:12,backgroundColor:'#E4F8F6',alignItems:'center',justifyContent:'center',marginBottom:9},
  quickActionIconBlue:{backgroundColor:'#EAF1FC'},
  quickActionIconGold:{backgroundColor:'#FFF5E3'},
  quickActionTitle:{fontSize:11,fontWeight:'900',color:COLORS.navy},
  quickActionSub:{fontSize:9,color:COLORS.muted,marginTop:3,lineHeight:13,paddingRight:8},
  quickActionArrow:{position:'absolute',right:12,top:13},
  bottomSpacer: { height: 8 },
});

export default function App() {
  const [fontsLoaded] = useFonts(Feather.font);
  if (!fontsLoaded) return <SafeAreaProvider><View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#F4FBFF',padding:24}}><SafeImage source={require('./assets/oralyn-official-logo.png')} style={{width:280,height:105,marginBottom:22}} resizeMode="contain" placeholder="Oralyn"/><ActivityIndicator size="large" color="#00BFC2"/><NativeText style={{marginTop:14,color:'#102C50',fontSize:13,fontWeight:'700'}}>Preparing your Oralyn experience…</NativeText></View></SafeAreaProvider>;
  return <SafeAreaProvider><LanguageProvider><AppContent /></LanguageProvider></SafeAreaProvider>;
}

