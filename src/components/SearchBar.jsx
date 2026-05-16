import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiX, FiFilter } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Input from "./ui/Input";
import MapDiscoveryModal from "./MapDiscoveryModal";
import { searchProviders } from "../api/search";

const aimags = [
  "Архангай", "Баян-Өлгий", "Баянхонгор", "Булган", "Говь-Алтай",
  "Говьсүмбэр", "Дархан-Уул", "Дорнод", "Дорноговь", "Дундговь",
  "Завхан", "Орхон", "Өвөрхангай", "Өмнөговь", "Сүхбаатар",
  "Сэлэнгэ", "Төв", "Увс", "Ховд", "Хөвсгөл", "Хэнтий"
];

import { createPortal } from "react-dom";

const toApiScope = (filterType) => {
  if (filterType === 'city') return 'city';
  if (filterType === 'locality' || filterType === 'others') return 'locality';
  return 'all';
};

const toBookingHospital = (item) => item?.hospital || item;

const getResultLocation = (item) => {
  if (item.kind === 'doctor') {
    return [item.specialty, item.hospital?.name].filter(Boolean).join(' - ');
  }

  return item.city === 'Улаанбаатар'
    ? [item.city, item.district].filter(Boolean).join(', ')
    : item.province || item.city || item.address;
};

const ResultLogo = ({ item }) => {
  if (item.image || item.imageUrl) {
    return (
      <img
        src={item.image || item.imageUrl}
        alt=""
        className="w-full h-full object-cover rounded-xl"
      />
    );
  }

  return <>{item.logo || '🏥'}</>;
};

const useSearchResults = ({ isOpen, query, filterType }) => {
  const [state, setState] = useState({ items: [], isLoading: false, error: null });

  useEffect(() => {
    if (!isOpen) return undefined;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const data = await searchProviders({
          q: query,
          scope: toApiScope(filterType),
          type: 'all',
          pageSize: 24,
        }, controller.signal);

        setState({ items: data.items, isLoading: false, error: null });
      } catch (error) {
        if (error.name === 'AbortError') return;
        setState({ items: [], isLoading: false, error });
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, query, filterType]);

  return state;
};

const MobileSearchOverlay = ({ isOpen, onClose, query, setQuery }) => {
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState('all'); // 'all', 'city', 'locality'
  const [selectedAimag, setSelectedAimag] = useState("Бүх аймаг");
  const [showAimagDropdown, setShowAimagDropdown] = useState(false);
  const { items: results, isLoading, error } = useSearchResults({ isOpen, query, filterType });
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.03 }
    }
  };

    return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 search-modal-container"
    >
      <div className="search-modal-header">
        <h2 className="search-modal-title">Эмнэлэг сонгох</h2>
        <button onClick={onClose} className="search-modal-close">
          <FiX size={28} />
        </button>
      </div>

      <div className="search-modal-search-row">
        <div className="search-modal-input-wrapper">
          <FiSearch className="search-modal-input-icon" size={20} />
          <input
            autoFocus
            type="text"
            className="search-modal-input"
            placeholder="Эмнэлэг хайх..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <button
          onClick={() => setShowAimagDropdown(!showAimagDropdown)}
          className="search-modal-filter-btn"
        >
          <FiFilter size={24} />
        </button>

        {/* Aimag Dropdown Overlay */}
        <AnimatePresence>
          {showAimagDropdown && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="position-absolute end-0 top-100 mt-2 w-100 px-5"
              style={{ zIndex: 120, right: 0 }}
            >
              <div
                className="bg-white rounded-2xl p-3 shadow-2xl border border-gray-100 overflow-y-auto no-scrollbar"
                style={{ maxHeight: '320px', width: '100%' }}
              >
                <div className="grid grid-cols-2 gap-2">
                  {["Бүх аймаг", ...aimags].map((aimag) => (
                    <button
                      key={aimag}
                      onClick={() => {
                        setSelectedAimag(aimag);
                        setFilterType('locality');
                        setShowAimagDropdown(false);
                      }}
                      className={`text-left px-3 py-2.5 rounded-xl text-[14px] transition-colors ${selectedAimag === aimag
                        ? 'bg-primary text-white fw-bold shadow-sm'
                        : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                      {aimag}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="search-modal-chips-container no-scrollbar">
        {[
          { id: 'all', label: 'Бүгд' },
          { id: 'city', label: 'Улаанбаатар' },
          { id: 'locality', label: 'Орон нутаг' },
        ].map((chip) => (
          <button
            key={chip.id}
            onClick={() => setFilterType(chip.id)}
            className={`search-modal-chip ${filterType === chip.id ? 'active' : ''}`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="hospital-list-container no-scrollbar"
      >
        <div className="flex flex-col">
          {isLoading && (
            <div className="py-6 text-center text-gray-400 font-medium">Searching...</div>
          )}
          {error && !isLoading && (
            <div className="py-6 text-center text-gray-400 font-medium">Search service unavailable</div>
          )}
          {!isLoading && !error && results.length === 0 && (
            <div className="py-6 text-center text-gray-400 font-medium">No results found</div>
          )}
          {!isLoading && !error && results.map((item) => (
              <button
                key={`${item.kind}-${item.id}`}
                onClick={() => {
                  setQuery("");
                  navigate("/booking", { state: { hospital: toBookingHospital(item), result: item } });
                  onClose();
                }}
                className="hospital-list-item"
              >
                <div className="hospital-item-logo-box">
                  <ResultLogo item={item} />
                </div>

                <div className="hospital-item-info">
                  <div className="hospital-item-name">
                    {item.name}
                  </div>
                  <div className="hospital-item-meta">
                    {getResultLocation(item)}
                  </div>
                </div>
              </button>
            ))}
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
};

const PremiumSearchOverlay = ({ isOpen, onClose, query, setQuery }) => {
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState('all'); // 'all', 'city', 'locality'
  const { items: results, isLoading, error } = useSearchResults({ isOpen, query, filterType });

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => { document.body.style.overflow = "unset"; };
  }, [isOpen]);

  if (!isOpen) return null;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.2, staggerChildren: 0.03 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 5 },
    visible: { opacity: 1, y: 0 }
  };

  return createPortal(
    <div className="search-premium-overlay" onClick={onClose}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        exit="hidden"
        className="search-premium-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="search-modal-close-top">
          <FiX size={20} />
        </button>

        <div className="search-premium-header">
          <h2 className="search-premium-title">Хайлт</h2>
          <div className="search-premium-box">
            <FiSearch className="text-gray-400" size={20} />
            <input
              autoFocus
              type="text"
              className="search-premium-input"
              placeholder="Эмнэлгийн нэр, мэргэжил..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="search-premium-content no-scrollbar">
          {/* 📍 Location Filter Chips (Desktop Version) */}
          <motion.div variants={itemVariants} className="d-flex gap-1 mb-4">
            {[
              { id: 'all', label: 'Бүгд' },
              { id: 'city', label: 'Улаанбаатар' },
              { id: 'locality', label: 'Орон нутаг' },
              { id: 'others', label: 'Бусад' },
            ].map((chip) => (
              <button
                key={chip.id}
                onClick={() => setFilterType(chip.id)}
                className={`px-5 py-2.5 rounded-full text-[12px] font-bold transition-all border ${filterType === chip.id
                  ? 'bg-[#007AFF] text-white border-transparent shadow-md'
                  : 'bg-white text-gray-500 border-gray-100 hover:bg-gray-50'
                  }`}
              >
                {chip.label}
              </button>
            ))}
          </motion.div>
          {/* 
          <motion.div variants={itemVariants} className="search-section-title">
            {query.length > 0 ? 'Хайлтын үр дүн' : 'Онцлох эмнэлгүүд'}
          </motion.div> */}

          {isLoading && (
            <div className="py-10 text-center text-gray-400 font-medium">Searching...</div>
          )}
          {error && !isLoading && (
            <div className="py-10 text-center text-gray-400 font-medium">Search service unavailable</div>
          )}
          {!isLoading && !error && results.length > 0 ? (
            <div className="search-popular-grid">
              {results.slice(0, 10).map((item) => (
                <motion.div
                  key={`${item.kind}-${item.id}`}
                  variants={itemVariants}
                  onClick={() => {
                    navigate("/booking", { state: { hospital: toBookingHospital(item), result: item } });
                    onClose();
                  }}
                  className="search-popular-card"
                >
                  <div className="search-popular-logo"><ResultLogo item={item} /></div>
                  <div>
                    <div className="search-popular-name">{item.name}</div>
                    <div className="search-popular-type">{getResultLocation(item)}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : !isLoading && !error ? (
            <div className="py-10 text-center text-gray-400 font-medium">
              Ийм эмнэлэг олдсонгүй
            </div>
          ) : null}
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [showPremiumOverlay, setShowPremiumOverlay] = useState(false);
  const [showMobileOverlay, setShowMobileOverlay] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);

  const handleSearch = () => {
    if (window.innerWidth < 768) {
      setShowMobileOverlay(true);
    } else {
      setShowPremiumOverlay(true);
    }
  };

  return (
    <>
      <div className={`search-island-wrapper`}>
        <div className="search-inner-wrapper d-flex flex-column flex-md-row align-items-stretch align-items-md-center gap-0">

          {/* 🔍 Search Input Wrapper (50%) */}
          <div className="search-input-section flex-grow-1">
            <Input
              placeholder="Эмнэлгийн нэрээр хайх"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClick={() => {
                if (window.innerWidth < 768) {
                  setShowMobileOverlay(true);
                } else {
                  setShowPremiumOverlay(true);
                }
              }}
              readOnly // Always open overlay for unified feel
              className="search-main-input border-0 shadow-none ps-0 cursor-pointer"
              containerClassName="mb-0 w-100"
              style={{ fontSize: "1rem" }}
            />
          </div>

          {/* 📏 Divider */}
          <div className="d-none d-md-block" style={{ height: '30px', width: '1px', background: 'rgba(0,0,0,0.08)', margin: '0 1.5rem' }}></div>

          {/* 📍 Location Input Sub-Island (50%) */}
          <div className="location-section flex-grow-1 d-flex align-items-center">
            <div className="location-sub-island d-flex align-items-center w-100">
              <Input
                placeholder="Google map ашиглах"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onClick={() => setShowMapModal(true)}
                readOnly
                className="location-inner-input border-0 shadow-none cursor-pointer hover:bg-gray-50 transition-colors"
                containerClassName="mb-0 w-100"
                style={{ fontSize: "1rem" }}
              />
            </div>
          </div>

          <button
            className="search-btn-primary ms-md-2"
            onClick={handleSearch}
            aria-label="Search"
          >
            <FiSearch size={18} className="search-btn-icon " />
            <span className="d-md-none fw-bold">Хайх</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showMobileOverlay && (
          <MobileSearchOverlay
            isOpen={showMobileOverlay}
            onClose={() => setShowMobileOverlay(false)}
            query={query}
            setQuery={setQuery}
          />
        )}
        {showPremiumOverlay && (
          <PremiumSearchOverlay
            isOpen={showPremiumOverlay}
            onClose={() => setShowPremiumOverlay(false)}
            query={query}
            setQuery={setQuery}
          />
        )}
        {showMapModal && (
          <MapDiscoveryModal
            isOpen={showMapModal}
            onClose={() => setShowMapModal(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

