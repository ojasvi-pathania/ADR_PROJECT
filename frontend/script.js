let currentStep = 0;

let reportData = {
    symptoms: "",
    medicine: "",
    age: "",
    duration: ""
};

// ---------------- CONTROL FLAGS ----------------

let aiSpeaking = false;

let conversationActive = false;

let processingResponse = false;

// ---------------- TRANSLATIONS ----------------

const translations = {

    english: {

        welcome:
            "Welcome. Please describe your symptoms.",

        medicine:
            "Which medicine did you take?",

        age:
            "What is your age?",

        duration:
            "How long after taking the medicine did symptoms appear?",

        generating:
            "Generating ADR analysis...",

        retry:
            "I could not hear you. Please repeat.",

        nomatch:
            "I could not understand. Please say it again.",

        mic:
            "Microphone not detected.",

        permission:
            "Microphone permission denied."
    },

    hindi: {

        welcome:
            "नमस्ते। कृपया अपने लक्षण बताइए।",

        medicine:
            "आपने कौन सी दवा ली थी?",

        age:
            "आपकी उम्र क्या है?",

        duration:
            "दवा लेने के कितनी देर बाद लक्षण शुरू हुए?",

        generating:
            "एडीआर रिपोर्ट तैयार की जा रही है।",

        retry:
            "मुझे आपकी आवाज़ ठीक से सुनाई नहीं दी। कृपया दोबारा बोलिए।",

        nomatch:
            "मैं समझ नहीं पाया। कृपया फिर से बोलिए।",

        mic:
            "माइक्रोफोन नहीं मिला।",

        permission:
            "माइक्रोफोन अनुमति नहीं मिली।"
    }
};

// ---------------- LANGUAGE DETECTION ----------------

function getLanguage() {

    if (
        languageSelect.value.includes("hi")
    ) {
        return "hindi";
    }

    return "english";
}

// ---------------- ELEMENTS ----------------

const startBtn =
    document.getElementById("startBtn");

const conversation =
    document.getElementById("conversation");

const languageSelect =
    document.getElementById("language");

// ---------------- SPEECH RECOGNITION ----------------

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

const recognition =
    new SpeechRecognition();

recognition.continuous = false;

recognition.interimResults = false;

recognition.maxAlternatives = 1;

// ---------------- SPEAK FUNCTION ----------------

function speak(text, callback = null) {

    aiSpeaking = true;

    window.speechSynthesis.cancel();

    const speech =
        new SpeechSynthesisUtterance(text);

    speech.lang = languageSelect.value;

    speech.rate = 1;

    speech.pitch = 1;

    speech.onend = () => {

        aiSpeaking = false;

        if (callback) {

            setTimeout(() => {
                callback();
            }, 500);
        }
    };

    window.speechSynthesis.speak(speech);
}

// ---------------- ADD MESSAGE ----------------

function addMessage(sender, text) {

    const formattedText =
        text.replace(/\n/g, "<br>");

    conversation.innerHTML += `
        <div class="mb-4 p-3 border rounded">
            <strong>${sender}:</strong>
            <p>${formattedText}</p>
        </div>
    `;

    conversation.scrollTop =
        conversation.scrollHeight;
}

// ---------------- BACKEND API ----------------

async function analyzeSymptoms(symptom) {

    try {

        const response = await fetch(
            "http://127.0.0.1:8000/analyze",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    symptom: symptom
                })
            }
        );

        const data =
            await response.json();

        return data.analysis;

    } catch (error) {

        return "Backend connection error.";
    }
}

// ---------------- START BUTTON ----------------

startBtn.addEventListener("click", () => {

    // CLEAR CHAT

    conversation.innerHTML = "";

    // RESET STATE

    currentStep = 0;

    processingResponse = false;

    conversationActive = true;

    reportData = {
        symptoms: "",
        medicine: "",
        age: "",
        duration: ""
    };

    recognition.lang =
        languageSelect.value;

    const welcome =
        translations[getLanguage()].welcome;

    addMessage("AI", welcome);

    speak(welcome, () => {

        recognition.start();

    });
});

// ---------------- MAIN FLOW ----------------

recognition.onresult =
async (event) => {

    const transcript =
        event.results[0][0].transcript;

    addMessage(
        "User",
        transcript
    );

    // ---------- STEP 0 ----------

    if (currentStep === 0) {

        reportData.symptoms =
            transcript;

        currentStep++;

        const question =
            translations[getLanguage()].medicine;

        addMessage("AI", question);

        speak(question, () => {

            recognition.start();

        });
    }

    // ---------- STEP 1 ----------

    else if (currentStep === 1) {

        reportData.medicine =
            transcript;

        currentStep++;

        const question =
            translations[getLanguage()].age;

        addMessage("AI", question);

        speak(question, () => {

            recognition.start();

        });
    }

    // ---------- STEP 2 ----------

    else if (currentStep === 2) {

        reportData.age =
            transcript;

        currentStep++;

        const question =
            translations[getLanguage()].duration;

        addMessage("AI", question);

        speak(question, () => {

            recognition.start();

        });
    }

    // ---------- STEP 3 ----------

    else if (currentStep === 3) {

        if (processingResponse) {
            return;
        }

        processingResponse = true;

        reportData.duration =
            transcript;

        addMessage(
            "AI",
            translations[getLanguage()].generating
        );

        const fullPrompt = `
Symptoms: ${reportData.symptoms}

Medicine: ${reportData.medicine}

Age: ${reportData.age}

Duration: ${reportData.duration}

Language: ${getLanguage()}
`;

        const aiResponse =
            await analyzeSymptoms(
                fullPrompt
            );

        // CLEAN RESPONSE

        const cleanResponse =
            aiResponse
            .replace(/\*\*/g, "")
            .replace(/\*/g, "")
            .replace(/#/g, "");

        // SHOW RESPONSE

        addMessage(
            "AI",
            cleanResponse
        );

        // END CONVERSATION

        conversationActive = false;

        // SHORT VOICE SUMMARY

        if (getLanguage() === "hindi") {

            speak(
                "एडीआर रिपोर्ट तैयार हो गई है। कृपया स्क्रीन पर रिपोर्ट देखें।"
            );

        } else {

            speak(
                "ADR report generated successfully. Please check the report on screen."
            );
        }

        // RESET EVERYTHING

        processingResponse = false;

        currentStep = 0;

        reportData = {
            symptoms: "",
            medicine: "",
            age: "",
            duration: ""
        };
    }
};

// ---------------- ERROR HANDLING ----------------

recognition.onerror = (event) => {

    console.log(
        "Speech recognition error:",
        event.error
    );

    if (event.error === "aborted") {
        return;
    }

    if (!conversationActive) {
        return;
    }

    let errorMessage =
        translations[getLanguage()].retry;

    if (event.error === "audio-capture") {

        errorMessage =
            translations[getLanguage()].mic;
    }

    else if (
        event.error === "not-allowed"
    ) {

        errorMessage =
            translations[getLanguage()].permission;
    }

    addMessage(
        "AI",
        errorMessage
    );

    speak(errorMessage, () => {

        recognition.start();

    });
};

// ---------------- NO MATCH ----------------

recognition.onnomatch = () => {

    if (!conversationActive) {
        return;
    }

    const retryMessage =
        translations[getLanguage()].nomatch;

    addMessage(
        "AI",
        retryMessage
    );

    speak(retryMessage, () => {

        recognition.start();

    });
};

// ---------------- ON END ----------------

recognition.onend = () => {

    if (aiSpeaking) {
        return;
    }

    if (processingResponse) {
        return;
    }

    if (!conversationActive) {
        return;
    }

    const retryMessage =
        translations[getLanguage()].retry;

    addMessage(
        "AI",
        retryMessage
    );

    speak(retryMessage, () => {

        recognition.start();

    });
};