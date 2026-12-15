"use client";

import * as React from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { normalizeArabicDigits, normalizePhone } from "@/lib/phone-validation";

export interface CountryDialCode {
  code: string;
  name: string;
  dialCode: string;
  flag: string;
}

export const POPULAR_COUNTRIES: CountryDialCode[] = [
  { code: "MA", name: "Maroc", dialCode: "+212", flag: "🇲🇦" },
  { code: "FR", name: "France", dialCode: "+33", flag: "🇫🇷" },
  { code: "ES", name: "Espagne", dialCode: "+34", flag: "🇪🇸" },
  { code: "BE", name: "Belgique", dialCode: "+32", flag: "🇧🇪" },
  { code: "CH", name: "Suisse", dialCode: "+41", flag: "🇨🇭" },
  { code: "IT", name: "Italie", dialCode: "+39", flag: "🇮🇹" },
  { code: "DE", name: "Allemagne", dialCode: "+49", flag: "🇩🇪" },
  { code: "GB", name: "Royaume-Uni", dialCode: "+44", flag: "🇬🇧" },
  { code: "NL", name: "Pays-Bas", dialCode: "+31", flag: "🇳🇱" },
  { code: "PT", name: "Portugal", dialCode: "+351", flag: "🇵🇹" },
  { code: "CA", name: "Canada", dialCode: "+1", flag: "🇨🇦" },
  { code: "US", name: "États-Unis", dialCode: "+1", flag: "🇺🇸" },
  { code: "AE", name: "Émirats arabes unis", dialCode: "+971", flag: "🇦🇪" },
  { code: "SA", name: "Arabie saoudite", dialCode: "+966", flag: "🇸🇦" },
  { code: "QA", name: "Qatar", dialCode: "+974", flag: "🇶🇦" },
  { code: "DZ", name: "Algérie", dialCode: "+213", flag: "🇩🇿" },
  { code: "TN", name: "Tunisie", dialCode: "+216", flag: "🇹🇳" },
  { code: "SN", name: "Sénégal", dialCode: "+221", flag: "🇸🇳" },
  { code: "CI", name: "Côte d'Ivoire", dialCode: "+225", flag: "🇨🇮" },
];

export const OTHER_COUNTRIES: CountryDialCode[] = [
  { code: "AF", name: "Afghanistan", dialCode: "+93", flag: "🇦🇫" },
  { code: "ZA", name: "Afrique du Sud", dialCode: "+27", flag: "🇿🇦" },
  { code: "AL", name: "Albanie", dialCode: "+355", flag: "🇦🇱" },
  { code: "AD", name: "Andorre", dialCode: "+376", flag: "🇦🇩" },
  { code: "AO", name: "Angola", dialCode: "+244", flag: "🇦🇴" },
  { code: "AR", name: "Argentine", dialCode: "+54", flag: "🇦🇷" },
  { code: "AM", name: "Arménie", dialCode: "+374", flag: "🇦🇲" },
  { code: "AU", name: "Australie", dialCode: "+61", flag: "🇦🇺" },
  { code: "AT", name: "Autriche", dialCode: "+43", flag: "🇦🇹" },
  { code: "AZ", name: "Azerbaïdjan", dialCode: "+994", flag: "🇦🇿" },
  { code: "BH", name: "Bahreïn", dialCode: "+973", flag: "🇧🇭" },
  { code: "BD", name: "Bangladesh", dialCode: "+880", flag: "🇧🇩" },
  { code: "BJ", name: "Bénin", dialCode: "+229", flag: "🇧🇯" },
  { code: "BY", name: "Biélorussie", dialCode: "+375", flag: "🇧🇾" },
  { code: "BO", name: "Bolivie", dialCode: "+591", flag: "🇧🇴" },
  { code: "BA", name: "Bosnie-Herzégovine", dialCode: "+387", flag: "🇧🇦" },
  { code: "BW", name: "Botswana", dialCode: "+267", flag: "🇧🇼" },
  { code: "BR", name: "Brésil", dialCode: "+55", flag: "🇧🇷" },
  { code: "BG", name: "Bulgarie", dialCode: "+359", flag: "🇧🇬" },
  { code: "BF", name: "Burkina Faso", dialCode: "+226", flag: "🇧🇫" },
  { code: "BI", name: "Burundi", dialCode: "+257", flag: "🇧🇮" },
  { code: "KH", name: "Cambodge", dialCode: "+855", flag: "🇰🇭" },
  { code: "CM", name: "Cameroun", dialCode: "+237", flag: "🇨🇲" },
  { code: "CV", name: "Cap-Vert", dialCode: "+238", flag: "🇨🇻" },
  { code: "CF", name: "Centrafrique", dialCode: "+236", flag: "🇨🇫" },
  { code: "CL", name: "Chili", dialCode: "+56", flag: "🇨🇱" },
  { code: "CN", name: "Chine", dialCode: "+86", flag: "🇨🇳" },
  { code: "CY", name: "Chypre", dialCode: "+357", flag: "🇨🇾" },
  { code: "CO", name: "Colombie", dialCode: "+57", flag: "🇨🇴" },
  { code: "KM", name: "Comores", dialCode: "+269", flag: "🇰🇲" },
  { code: "CG", name: "Congo", dialCode: "+242", flag: "🇨🇬" },
  { code: "CD", name: "Congo (RDC)", dialCode: "+243", flag: "🇨🇩" },
  { code: "KR", name: "Corée du Sud", dialCode: "+82", flag: "🇰🇷" },
  { code: "CR", name: "Costa Rica", dialCode: "+506", flag: "🇨🇷" },
  { code: "HR", name: "Croatie", dialCode: "+385", flag: "🇭🇷" },
  { code: "CU", name: "Cuba", dialCode: "+53", flag: "🇨🇺" },
  { code: "DK", name: "Danemark", dialCode: "+45", flag: "🇩🇰" },
  { code: "DJ", name: "Djibouti", dialCode: "+253", flag: "🇩🇯" },
  { code: "EG", name: "Égypte", dialCode: "+20", flag: "🇪🇬" },
  { code: "EC", name: "Équateur", dialCode: "+593", flag: "🇪🇨" },
  { code: "EE", name: "Estonie", dialCode: "+372", flag: "🇪🇪" },
  { code: "ET", name: "Éthiopie", dialCode: "+251", flag: "🇪🇹" },
  { code: "FI", name: "Finlande", dialCode: "+358", flag: "🇫🇮" },
  { code: "GA", name: "Gabon", dialCode: "+241", flag: "🇬🇦" },
  { code: "GM", name: "Gambie", dialCode: "+220", flag: "🇬🇲" },
  { code: "GE", name: "Géorgie", dialCode: "+995", flag: "🇬🇪" },
  { code: "GH", name: "Ghana", dialCode: "+233", flag: "🇬🇭" },
  { code: "GI", name: "Gibraltar", dialCode: "+350", flag: "🇬🇮" },
  { code: "GR", name: "Grèce", dialCode: "+30", flag: "🇬🇷" },
  { code: "GP", name: "Guadeloupe", dialCode: "+590", flag: "🇬🇵" },
  { code: "GT", name: "Guatemala", dialCode: "+502", flag: "🇬🇹" },
  { code: "GN", name: "Guinée", dialCode: "+224", flag: "🇬🇳" },
  { code: "GQ", name: "Guinée équatoriale", dialCode: "+240", flag: "🇬🇶" },
  { code: "GW", name: "Guinée-Bissau", dialCode: "+245", flag: "🇬🇼" },
  { code: "GF", name: "Guyane française", dialCode: "+594", flag: "🇬🇫" },
  { code: "HT", name: "Haïti", dialCode: "+509", flag: "🇭🇹" },
  { code: "HK", name: "Hong Kong", dialCode: "+852", flag: "🇭🇰" },
  { code: "HU", name: "Hongrie", dialCode: "+36", flag: "🇭🇺" },
  { code: "IN", name: "Inde", dialCode: "+91", flag: "🇮🇳" },
  { code: "ID", name: "Indonésie", dialCode: "+62", flag: "🇮🇩" },
  { code: "IQ", name: "Irak", dialCode: "+964", flag: "🇮🇶" },
  { code: "IR", name: "Iran", dialCode: "+98", flag: "🇮🇷" },
  { code: "IE", name: "Irlande", dialCode: "+353", flag: "🇮🇪" },
  { code: "IS", name: "Islande", dialCode: "+354", flag: "🇮🇸" },
  { code: "IL", name: "Israël", dialCode: "+972", flag: "🇮🇱" },
  { code: "JP", name: "Japon", dialCode: "+81", flag: "🇯🇵" },
  { code: "JO", name: "Jordanie", dialCode: "+962", flag: "🇯🇴" },
  { code: "KZ", name: "Kazakhstan", dialCode: "+7", flag: "🇰🇿" },
  { code: "KE", name: "Kenya", dialCode: "+254", flag: "🇰🇪" },
  { code: "KW", name: "Koweït", dialCode: "+965", flag: "🇰🇼" },
  { code: "LV", name: "Lettonie", dialCode: "+371", flag: "🇱🇻" },
  { code: "LB", name: "Liban", dialCode: "+961", flag: "🇱🇧" },
  { code: "LR", name: "Libéria", dialCode: "+231", flag: "🇱🇷" },
  { code: "LY", name: "Libye", dialCode: "+218", flag: "🇱🇾" },
  { code: "LI", name: "Liechtenstein", dialCode: "+423", flag: "🇱🇮" },
  { code: "LT", name: "Lituanie", dialCode: "+370", flag: "🇱🇹" },
  { code: "LU", name: "Luxembourg", dialCode: "+352", flag: "🇱🇺" },
  { code: "MK", name: "Macédoine du Nord", dialCode: "+389", flag: "🇲🇰" },
  { code: "MG", name: "Madagascar", dialCode: "+261", flag: "🇲🇬" },
  { code: "MY", name: "Malaisie", dialCode: "+60", flag: "🇲🇾" },
  { code: "ML", name: "Mali", dialCode: "+223", flag: "🇲🇱" },
  { code: "MT", name: "Malte", dialCode: "+356", flag: "🇲🇹" },
  { code: "MQ", name: "Martinique", dialCode: "+596", flag: "🇲🇶" },
  { code: "MU", name: "Maurice", dialCode: "+230", flag: "🇲🇺" },
  { code: "MR", name: "Mauritanie", dialCode: "+222", flag: "🇲🇷" },
  { code: "YT", name: "Mayotte", dialCode: "+262", flag: "🇾🇹" },
  { code: "MX", name: "Mexique", dialCode: "+52", flag: "🇲🇽" },
  { code: "MD", name: "Moldavie", dialCode: "+373", flag: "🇲🇩" },
  { code: "MC", name: "Monaco", dialCode: "+377", flag: "🇲🇨" },
  { code: "ME", name: "Monténégro", dialCode: "+382", flag: "🇲🇪" },
  { code: "MZ", name: "Mozambique", dialCode: "+258", flag: "🇲🇿" },
  { code: "NA", name: "Namibie", dialCode: "+264", flag: "🇳🇦" },
  { code: "NE", name: "Niger", dialCode: "+227", flag: "🇳🇪" },
  { code: "NG", name: "Nigeria", dialCode: "+234", flag: "🇳🇬" },
  { code: "NO", name: "Norvège", dialCode: "+47", flag: "🇳🇴" },
  { code: "NC", name: "Nouvelle-Calédonie", dialCode: "+687", flag: "🇳🇨" },
  { code: "NZ", name: "Nouvelle-Zélande", dialCode: "+64", flag: "🇳🇿" },
  { code: "OM", name: "Oman", dialCode: "+968", flag: "🇴🇲" },
  { code: "UG", name: "Ouganda", dialCode: "+256", flag: "🇺🇬" },
  { code: "UZ", name: "Ouzbékistan", dialCode: "+998", flag: "🇺🇿" },
  { code: "PK", name: "Pakistan", dialCode: "+92", flag: "🇵🇰" },
  { code: "PS", name: "Palestine", dialCode: "+970", flag: "🇵🇸" },
  { code: "PA", name: "Panama", dialCode: "+507", flag: "🇵🇦" },
  { code: "PY", name: "Paraguay", dialCode: "+595", flag: "🇵🇾" },
  { code: "PE", name: "Pérou", dialCode: "+51", flag: "🇵🇪" },
  { code: "PH", name: "Philippines", dialCode: "+63", flag: "🇵🇭" },
  { code: "PL", name: "Pologne", dialCode: "+48", flag: "🇵🇱" },
  { code: "PF", name: "Polynésie française", dialCode: "+689", flag: "🇵🇫" },
  { code: "RE", name: "La Réunion", dialCode: "+262", flag: "🇷🇪" },
  { code: "RO", name: "Roumanie", dialCode: "+40", flag: "🇷🇴" },
  { code: "RU", name: "Russie", dialCode: "+7", flag: "🇷🇺" },
  { code: "RW", name: "Rwanda", dialCode: "+250", flag: "🇷🇼" },
  { code: "RS", name: "Serbie", dialCode: "+381", flag: "🇷🇸" },
  { code: "SC", name: "Seychelles", dialCode: "+248", flag: "🇸🇨" },
  { code: "SL", name: "Sierra Leone", dialCode: "+232", flag: "🇸🇱" },
  { code: "SG", name: "Singapour", dialCode: "+65", flag: "🇸🇬" },
  { code: "SK", name: "Slovaquie", dialCode: "+421", flag: "🇸🇰" },
  { code: "SI", name: "Slovénie", dialCode: "+386", flag: "🇸🇮" },
  { code: "SO", name: "Somalie", dialCode: "+252", flag: "🇸🇴" },
  { code: "SD", name: "Soudan", dialCode: "+249", flag: "🇸🇩" },
  { code: "LK", name: "Sri Lanka", dialCode: "+94", flag: "🇱🇰" },
  { code: "SE", name: "Suède", dialCode: "+46", flag: "🇸🇪" },
  { code: "SY", name: "Syrie", dialCode: "+963", flag: "🇸🇾" },
  { code: "TW", name: "Taïwan", dialCode: "+886", flag: "🇹🇼" },
  { code: "TZ", name: "Tanzanie", dialCode: "+255", flag: "🇹🇿" },
  { code: "TD", name: "Tchad", dialCode: "+235", flag: "🇹🇩" },
  { code: "CZ", name: "Tchéquie", dialCode: "+420", flag: "🇨🇿" },
  { code: "TH", name: "Thaïlande", dialCode: "+66", flag: "🇹🇭" },
  { code: "TG", name: "Togo", dialCode: "+228", flag: "🇹🇬" },
  { code: "TR", name: "Turquie", dialCode: "+90", flag: "🇹🇷" },
  { code: "UA", name: "Ukraine", dialCode: "+380", flag: "🇺🇦" },
  { code: "UY", name: "Uruguay", dialCode: "+598", flag: "🇺🇾" },
  { code: "VE", name: "Venezuela", dialCode: "+58", flag: "🇻🇪" },
  { code: "VN", name: "Viêt Nam", dialCode: "+84", flag: "🇻🇳" },
  { code: "YE", name: "Yémen", dialCode: "+967", flag: "🇾🇪" },
  { code: "ZM", name: "Zambie", dialCode: "+260", flag: "🇿🇲" },
  { code: "ZW", name: "Zimbabwe", dialCode: "+263", flag: "🇿🇼" },
];

export const ALL_COUNTRIES: CountryDialCode[] = [...POPULAR_COUNTRIES, ...OTHER_COUNTRIES];

const DEFAULT_COUNTRY = POPULAR_COUNTRIES[0]; // Maroc +212

function normalizeText(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function findCountryByDialCode(dialCode?: string): CountryDialCode {
  if (!dialCode) return DEFAULT_COUNTRY;
  const trimmed = dialCode.trim();
  const normalized = trimmed.startsWith("+") ? trimmed : `+${trimmed}`;
  return ALL_COUNTRIES.find((c) => c.dialCode === normalized) ?? {
    code: "",
    name: normalized,
    dialCode: normalized,
    flag: "🌐",
  };
}

/**
 * Safely combines a country dial code prefix with a phone number entered or autofilled by the user.
 * Prevents duplicate prefixes (e.g. "+212 +212 6...") if the user pasted or autofilled an international number.
 */
export function formatPhoneWithPrefix(prefix: string, rawNumber: string): string {
  const cleanPrefix = (prefix || "+212").trim();
  const cleanNumber = normalizeArabicDigits(rawNumber || "").trim();
  if (!cleanNumber) return "";

  const compact = cleanNumber.replace(/[\s().-]+/g, "");
  if (compact.startsWith("+")) {
    return normalizePhone(compact);
  }
  if (compact.startsWith("00")) {
    return normalizePhone("+" + compact.slice(2));
  }

  const prefixDigits = cleanPrefix.replace(/\D/g, "");
  if (prefixDigits && compact.startsWith(prefixDigits) && compact.length >= prefixDigits.length + 8) {
    return normalizePhone(`+${compact}`);
  }

  // Supprimer le 0 national initial pour les pays à préfixe trunk 0 (Maroc, France, UK, etc.)
  const stripped = compact.startsWith("0") ? compact.replace(/^0+/, "") : compact;
  return normalizePhone(`${cleanPrefix}${stripped}`);
}

export interface PhonePrefixHandle {
  readonly value: string;
}

export interface PhonePrefixSelectProps {
  id?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (dialCode: string) => void;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

/**
 * Country dial code selector rendered as a Popover button (no <input> inside the form).
 * Because there is no text input in the form DOM, browser autofill (Chrome/Safari/Edge/Firefox)
 * will never overwrite the country prefix with a full phone number.
 */
export const PhonePrefixSelect = React.forwardRef<PhonePrefixHandle, PhonePrefixSelectProps>(
  (
    {
      id,
      value,
      defaultValue = "+212",
      onValueChange,
      disabled = false,
      className,
      ariaLabel = "Indicatif téléphonique du pays",
    },
    ref
  ) => {
    const isControlled = value !== undefined;
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [internalCountry, setInternalCountry] = React.useState<CountryDialCode>(() =>
      findCountryByDialCode(isControlled ? value : defaultValue)
    );
    const searchInputRef = React.useRef<HTMLInputElement>(null);

    const selectedCountry = React.useMemo(() => {
      if (!isControlled) return internalCountry;
      if (internalCountry.dialCode === (value?.trim() || "+212")) {
        return internalCountry;
      }
      return findCountryByDialCode(value);
    }, [isControlled, internalCountry, value]);

    React.useImperativeHandle(
      ref,
      () => ({
        get value() {
          return selectedCountry.dialCode;
        },
      }),
      [selectedCountry.dialCode]
    );

    const handleSelect = (country: CountryDialCode) => {
      setInternalCountry(country);
      onValueChange?.(country.dialCode);
      setOpen(false);
      setSearch("");
    };

    const query = normalizeText(search);
    const digitsQuery = search.replace(/\D/g, "");

    const filteredCountries = React.useMemo(() => {
      if (!query) return null;
      return ALL_COUNTRIES.filter((c) => {
        const nameMatch = normalizeText(c.name).includes(query);
        const codeMatch = c.code.toLowerCase() === query;
        const dialMatch =
          c.dialCode.includes(query) ||
          (digitsQuery.length > 0 && c.dialCode.replace(/\D/g, "").includes(digitsQuery));
        return nameMatch || codeMatch || dialMatch;
      });
    }, [query, digitsQuery]);

    React.useEffect(() => {
      if (open) {
        const timer = setTimeout(() => {
          searchInputRef.current?.focus();
        }, 20);
        return () => clearTimeout(timer);
      } else {
        setSearch("");
      }
    }, [open]);

    const renderOption = (country: CountryDialCode) => {
      const isSelected =
        selectedCountry.code
          ? selectedCountry.code === country.code
          : selectedCountry.dialCode === country.dialCode;
      return (
        <button
          key={`${country.code}-${country.dialCode}`}
          type="button"
          role="option"
          aria-selected={isSelected}
          onClick={() => handleSelect(country)}
          className={cn(
            "flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none",
            isSelected && "bg-primary/10 font-semibold text-primary"
          )}
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="text-base leading-none shrink-0" aria-hidden="true">
              {country.flag}
            </span>
            <span className="truncate">{country.name}</span>
          </span>
          <span className="flex items-center gap-1.5 shrink-0 text-xs font-bold text-slate-500">
            <span>{country.dialCode}</span>
            {isSelected && <Check className="h-3.5 w-3.5 text-primary" />}
          </span>
        </button>
      );
    };

    return (
      <Popover open={disabled ? false : open} onOpenChange={(next) => !disabled && setOpen(next)}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-label={ariaLabel}
            disabled={disabled}
            className={cn(
              "inline-flex h-11 w-[108px] shrink-0 items-center justify-between gap-1 rounded-md border border-slate-300 bg-background px-2.5 text-sm font-bold text-primary ring-offset-background transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
              className
            )}
          >
            <span className="flex items-center gap-1.5 truncate">
              <span className="text-base leading-none" aria-hidden="true">
                {selectedCountry.flag}
              </span>
              <span>{selectedCountry.dialCode}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          sideOffset={4}
          className="w-[280px] p-0 bg-white border-slate-200 shadow-lg"
        >
          <div className="flex items-center border-b border-slate-200 px-2.5 py-2">
            <Search className="mr-2 h-4 w-4 shrink-0 text-slate-400" />
            <input
              ref={searchInputRef}
              type="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              name="country-dial-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un pays ou +212..."
              className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <div
            role="listbox"
            className="max-h-64 overflow-y-auto p-1.5"
          >
            {filteredCountries ? (
              filteredCountries.length > 0 ? (
                filteredCountries.map(renderOption)
              ) : (
                <div className="py-6 text-center text-xs text-slate-500">
                  Aucun pays trouvé
                </div>
              )
            ) : (
              <>
                <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Pays fréquents
                </div>
                {POPULAR_COUNTRIES.map(renderOption)}
                <div className="my-1.5 h-px bg-slate-100" />
                <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Tous les pays
                </div>
                {OTHER_COUNTRIES.map(renderOption)}
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>
    );
  }
);

PhonePrefixSelect.displayName = "PhonePrefixSelect";
