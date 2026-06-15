from dotenv import load_dotenv
import os

load_dotenv()

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY")
)
def analyze_symptoms(symptom):

    try:
        prompt = f"""
You are an ADR healthcare assistant.

The user may speak in Hindi or English.

Understand the patient's language.

BUT ALWAYS generate the FINAL ADR report in PROFESSIONAL ENGLISH.

RULES:
- No tables
- No markdown
- No random symbols
- Short clean report
- Maximum 8 lines

Patient Information:
{symptom}

Generate ONLY:

Symptoms:
Medicine:
Severity:
Possible ADR:
Advice:
"""
        
        
        completion = client.chat.completions.create(
            model="meta-llama/llama-3-8b-instruct",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )

        answer = completion.choices[0].message.content

        return {
            "analysis": answer
        }

    except Exception as e:

        print("ERROR:", e)

        return {
            "analysis": f"Error: {str(e)}"
        }