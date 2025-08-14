function debounce(func, wait) {
      let timeout;
      return function(...args) {
        const context = this;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), wait);
      };
    }

    // Sample data for demonstration
    const sampleResults = [];

    // DOM Elements
    const jobDescriptionEl = document.getElementById('jobDescription');
    const recordButton = document.getElementById('recordButton');
    const micIcon = document.getElementById('micIcon');
    const voiceStatus = document.getElementById('voiceStatus');
    const voiceWaveform = document.getElementById('voiceWaveform');
    const voiceError = document.getElementById('voiceError');
    const submitButton = document.getElementById('submitButton');
    const spinner = document.getElementById('spinner');
    const resultsSection = document.getElementById('resultsSection');
    const resultsContainer = document.getElementById('resultsContainer');
    const confidenceThreshold = document.getElementById('confidenceThreshold');
    const thresholdValue = document.getElementById('thresholdValue');
    const explainabilityContent = document.getElementById('explainabilityContent');
    const feedbackDetails = document.getElementById('feedbackDetails');
    const feedbackThankYou = document.getElementById('feedbackThankYou');
    const feedbackCorrect = document.getElementById('feedbackCorrect');
    const feedbackIncorrect = document.getElementById('feedbackIncorrect');
    const feedbackSuggest = document.getElementById('feedbackSuggest');
    const submitFeedback = document.getElementById('submitFeedback');
    const languageSelectors = document.querySelectorAll('.language-selector');
    const resumeUpload = document.getElementById('resumeUpload');
    const resumeInput = document.getElementById('resumeInput');
    const resumePreview = document.getElementById('resumePreview');
    const resumeFileName = document.getElementById('resumeFileName');
    const resumeError = document.getElementById('resumeError');
    const analyzeResumeBtn = document.getElementById('analyzeResumeBtn');

    // App State
    let currentLanguage = 'en';
    let isRecording = false;
    let selectedCode = null;
    let recognition = null;
    let resumeFile = null;

    // Initialize Speech Recognition
    function initSpeechRecognition() {
      if (!('webkitSpeechRecognition' in window)) {
        voiceError.textContent = 'Speech recognition not supported in your browser. Try Chrome or Edge.';
        voiceError.classList.remove('hidden');
        recordButton.disabled = true;
        return false;
      }
      
      recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = getSpeechRecognitionLanguage(currentLanguage);
      
      recognition.onstart = function() {
        isRecording = true;
        recordButton.classList.add('recording-animation', 'bg-primary-100', 'border-primary-300', 'text-primary-600');
        micIcon.setAttribute('d', 'M5.636 04.707m0 0l-3.536 3.536m3.536-3.536l3.536 3.536m-3.536-3.536l-3.536 3.536m12.728 0l3.536 3.536m-3.536-3.536l3.536-3.536m-3.536 3.536l-3.536-3.536M8 12a4 4 0 008 0v-1m0 0a4 4 0 00-4-4H7a4 4 0 00-4 4v1a4 4 0 004 4h1a4 4 0 004-4z');
        voiceStatus.innerHTML = '<span class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Listening...';
        voiceWaveform.classList.remove('opacity-0');
        voiceError.classList.add('hidden');
      };
      
      recognition.onresult = function(event) {
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        // Update the textarea with both interim and final results
        if (finalTranscript) {
          jobDescriptionEl.value = finalTranscript;
          voiceStatus.innerHTML = '<span class="w-2 h-2 bg-green-500 rounded-full"></span> Finished listening';
        } else if (interimTranscript) {
          jobDescriptionEl.value = interimTranscript;
          voiceStatus.innerHTML = '<span class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Listening...';
        }
      };
      
      recognition.onerror = function(event) {
        console.error('Speech recognition error', event.error);
        stopVoiceRecognition();
        
        const errorMessages = {
          'no-speech': 'No speech detected. Please try again.',
          'audio-capture': 'No microphone found. Ensure a microphone is connected.',
          'not-allowed': 'Microphone access denied. Please allow microphone access.',
          'aborted': 'Speech recognition aborted.',
          'network': 'Network error occurred during recognition.',
          'language-not-supported': 'Selected language not supported for speech recognition.'
        };
        
        voiceError.textContent = errorMessages[event.error] || 'Error occurred during speech recognition';
        voiceError.classList.remove('hidden');
        voiceStatus.innerHTML = '<span class="w-2 h-2 bg-red-500 rounded-full"></span> Error occurred';
      };
      
      recognition.onend = function() {
        if (isRecording) {
          // If we're still supposed to be recording, restart
          recognition.start();
        }
      };
      
      return true;
    }
    
    function startVoiceRecognition() {
      if (!recognition) {
        if (!initSpeechRecognition()) {
          return;
        }
      }
      
      // Update language in case it changed
      recognition.lang = getSpeechRecognitionLanguage(currentLanguage);
      
      try {
        recognition.start();
      } catch (e) {
        console.error('Recognition start error:', e);
        voiceError.textContent = 'Error starting voice recognition. Try again.';
        voiceError.classList.remove('hidden');
      }
    }
    
    function stopVoiceRecognition() {
      isRecording = false;
      if (recognition) {
        try {
          recognition.stop();
        } catch (e) {
          console.error('Recognition stop error:', e);
        }
      }
      
      recordButton.classList.remove('recording-animation', 'bg-primary-100', 'border-primary-300', 'text-primary-600');
      micIcon.setAttribute('d', 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z');
      voiceStatus.innerHTML = '<span class="w-2 h-2 bg-gray-400 rounded-full"></span> Not recording';
      voiceWaveform.classList.add('opacity-0');
    }
    
    function getSpeechRecognitionLanguage(langCode) {
      // Map your language codes to SpeechRecognition language codes
      const languageMap = {
        'en': 'en-US',
        'hi': 'hi-IN',
        'bn': 'bn-IN',
        'ta': 'ta-IN',
        'te': 'te-IN',
        'mr': 'mr-IN',
        'gu': 'gu-IN',
        'kn': 'kn-IN',
        'ml': 'ml-IN',
        'pa': 'pa-IN',
        'or': 'or-IN'
      };
      
      return languageMap[langCode] || 'en-US';
    }

    // Resume Upload Functions
    function handleResumeUpload(event) {
      const file = event.target.files[0];
      if (!file) return;
      
      // Validate file type
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(file.type)) {
        resumeError.textContent = 'Please upload a PDF or Word document';
        resumeError.classList.remove('hidden');
        return;
      }
      
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        resumeError.textContent = 'File size must be less than 5MB';
        resumeError.classList.remove('hidden');
        return;
      }
      
      resumeFile = file;
      resumeError.classList.add('hidden');
      resumeUpload.classList.add('active');
      resumeFileName.textContent = file.name;
      resumePreview.classList.remove('hidden');
      analyzeResumeBtn.classList.remove('hidden');
    }
    
    function analyzeResume() {
      if (!resumeFile) return;
      
      // Show loading state
      analyzeResumeBtn.disabled = true;
      analyzeResumeBtn.innerHTML = `
        <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Analyzing...
      `;
      
      // Simulate resume analysis (in a real app, you would send to a backend API)
      setTimeout(() => {
        // Extract text from resume (simulated)
        const simulatedResumeText = `
          Experienced Database Administrator with 5+ years working with SQL and NoSQL databases.
          Skilled in database design, optimization, and security. Proficient in MySQL, MongoDB, and PostgreSQL.
          Responsibilities included:
          - Designing and implementing database schemas
          - Optimizing query performance
          - Ensuring data security and integrity
          - Managing database backups and recovery
        `;
        
        // Populate the job description with extracted text
        jobDescriptionEl.value = simulatedResumeText;
        
        // Show success message
        resumeError.classList.add('hidden');
        resumeError.textContent = '';
        
        // Reset button
        analyzeResumeBtn.disabled = false;
        analyzeResumeBtn.textContent = 'Analyze Resume';
        
        // Auto-submit to get results
        submitButton.click();
      }, 2000);
    }

    // Event Listeners
    confidenceThreshold.addEventListener('input', function() {
      thresholdValue.textContent = `${this.value}%`;
      filterResultsByConfidence(this.value);
    });

    submitButton.addEventListener('click', function() {
      const text = jobDescriptionEl.value.trim();
      
      if (!text) {
        alert('Please enter a job description or upload a resume');
        return;
      }
      
      // Show loading state
      submitButton.disabled = true;
      spinner.classList.remove('opacity-0');
      
      // Simulate API call
      setTimeout(() => {
        showResults();
        submitButton.disabled = false;
        spinner.classList.add('opacity-0');
      }, 1500);
    });

    recordButton.addEventListener('click', function() {
      if (isRecording) {
        stopVoiceRecognition();
      } else {
        startVoiceRecognition();
      }
    });

    feedbackCorrect.addEventListener('click', function() {
      feedbackDetails.classList.add('hidden');
      feedbackThankYou.classList.remove('hidden');
      setTimeout(() => {
        feedbackThankYou.classList.add('hidden');
      }, 3000);
    });

    feedbackIncorrect.addEventListener('click', function() {
      showFeedbackForm('incorrect');
    });

    feedbackSuggest.addEventListener('click', function() {
      showFeedbackForm('suggest');
    });

    submitFeedback.addEventListener('click', function() {
      feedbackDetails.classList.add('hidden');
      feedbackThankYou.classList.remove('hidden');
      setTimeout(() => {
        feedbackThankYou.classList.add('hidden');
      }, 3000);
    });

    languageSelectors.forEach(selector => {
      selector.addEventListener('click', function() {
        languageSelectors.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        currentLanguage = this.dataset.lang;
        
        const placeholders = {
          en: "Enter job description in English...",
          hi: "नौकरी का विवरण हिंदी में दर्ज करें...",
          bn: "ইংরেজি বা বাংলায় কাজের বিবরণ লিখুন...",
          ta: "தமிழில் வேலை விளக்கத்தை உள்ளிடவும்...",
          te: "ఉద్యోగ వివరణ తెలుగులో నమోదు చేయండి...",
          mr: "मराठी मध्ये नोकरीचे वर्णन प्रविष्ट करा...",
          gu: "અંગ્રેજી અથવા ગુજરાતીમાં નોકરીનું વર્ણન દાખલ કરો...",
          kn: "ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಕನ್ನಡದಲ್ಲಿ ಉದ್ಯೋಗ ವಿವರಣೆಯನ್ನು ನಮೂದಿಸಿ...",
          ml: "ഇംഗ്ലീഷ് അല്ലെങ്കിൽ മലയാളത്തിൽ ജോലി വിവരണം നൽകുക...",
          pa: "ਅੰਗ੍ਰੇਜ਼ੀ ਜਾਂ ਪੰਜਾਬੀ ਵਿੱਚ ਨੌਕਰੀ ਦਾ ਵੇਰਵਾ ਦਰਜ ਕਰੋ...",
          or: "ଇଂରାଜୀ କିମ୍ବା ଓଡ଼ିଆରେ ଚାକିରି ବର୍ଣ୍ଣନା ପ୍ରବେଶ କରନ୍ତୁ..."
        };
        jobDescriptionEl.placeholder = placeholders[currentLanguage] || placeholders['en'];
        
        // Update font class
        const fontClasses = {
          en: '',
          hi: 'hindi-input',
          bn: 'bengali-input',
          ta: 'tamil-input',
          te: 'telugu-input',
          mr: 'hindi-input',
          gu: 'gujarati-input',
          kn: 'kannada-input',
          ml: 'malayalam-input',
          pa: 'punjabi-input',
          or: 'oriya-input'
        };
        
        // Remove all language-specific font classes
        Object.values(fontClasses).forEach(cls => {
          if (cls) jobDescriptionEl.classList.remove(cls);
        });
        
        // Add the appropriate class
        if (fontClasses[currentLanguage]) {
          jobDescriptionEl.classList.add(fontClasses[currentLanguage]);
        }
        
        // If we're currently recording, update the recognition language
        if (isRecording && recognition) {
          recognition.lang = getSpeechRecognitionLanguage(currentLanguage);
        }
      });
    });

    // Resume Upload Event Listeners
    resumeInput.addEventListener('change', handleResumeUpload);
    analyzeResumeBtn.addEventListener('click', analyzeResume);
    
    // Drag and drop for resume upload
    resumeUpload.addEventListener('dragover', (e) => {
      e.preventDefault();
      resumeUpload.classList.add('active');
    });
    
    resumeUpload.addEventListener('dragleave', () => {
      if (!resumeFile) {
        resumeUpload.classList.remove('active');
      }
    });
    
    resumeUpload.addEventListener('drop', (e) => {
      e.preventDefault();
      resumeUpload.classList.remove('active');
      if (e.dataTransfer.files.length) {
        resumeInput.files = e.dataTransfer.files;
        handleResumeUpload({ target: resumeInput });
      }
    });

    // Functions
document.getElementById("submitButton").addEventListener("click", function () {
    const searchVal = document.getElementById("jobDescription").value.trim();
    const resultsSectionEl = document.getElementById("resultsSection");
    const resultsContainerEl = document.getElementById("resultsContainer");
    const spinner = document.getElementById("spinner");

    if (searchVal.length > 0) {
        resultsSectionEl.classList.remove("hidden");
        resultsContainerEl.innerHTML = `<p class="text-gray-500">Loading...</p>`;
        spinner.style.opacity = "1"; // show spinner

         fetch(`http://localhost/backend.php?search=${encodeURIComponent(searchVal)}`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Network error: " + response.status);
            }
            return response.text(); // ✅ HTML response
        })
        .then(htmlData => {
            resultsContainerEl.innerHTML = htmlData  || "No results found"; // ✅ Directly insert HTML from backend
            resultsSectionEl.classList.remove("hidden"); // show section
        })
        .catch(error => {
            resultsContainerEl.innerHTML = `<p class="text-red-500">Error: ${error.message}</p>`;
            resultsSectionEl.classList.remove("hidden");
        })
        .finally(() => {
            spinner.style.opacity = "0"; // hide spinner
        });

} else {
    resultsContainerEl.innerHTML = `<p class="text-red-500">Please enter a job description.</p>`;
    resultsSectionEl.classList.remove("hidden");
}
});


 // 300ms debounce


function showResults(html) {
  // Show the results section
  resultsSection.classList.remove('hidden');

  // Inject backend HTML into results container
  renderResults(html);

  // If explainability section is also HTML from backend
  updateExplainability(html);
}

function renderResults(htmlContent) {
  resultsContainer.innerHTML = htmlContent || "<p>No results found</p>";
}

function updateExplainability(htmlContent) {
  explainabilityContent.innerHTML = htmlContent || "";
}



    function filterResultsByConfidence(threshold) {
      const filtered = sampleResults.filter(result => result.confidence >= threshold);
      renderResults(filtered);
    }

    function showFeedbackForm(type) {
      feedbackDetails.classList.remove('hidden');
      feedbackThankYou.classList.add('hidden');
    }

    // Initialize
    document.querySelector('[data-lang="en"]').classList.add('active');
    initSpeechRecognition();