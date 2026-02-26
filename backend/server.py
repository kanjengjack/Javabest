from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, date
import httpx
import random
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

class PrayerTimesRequest(BaseModel):
    latitude: float
    longitude: float
    method: int = 2  # Islamic Society of North America

class PrayerTimesResponse(BaseModel):
    date: str
    hijri_date: str
    timings: Dict[str, str]
    location: Optional[str] = None

class DailyVerseResponse(BaseModel):
    id: str
    verse_arabic: str
    verse_translation: str
    surah_name: str
    surah_number: int
    verse_number: int
    spiritual_reflection: str
    theme: str
    language: str

class IbadahTracker(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str
    fajr: bool = False
    dhuhr: bool = False
    asr: bool = False
    maghrib: bool = False
    isha: bool = False
    tilawah: bool = False
    sedekah: bool = False
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class IbadahTrackerUpdate(BaseModel):
    fajr: Optional[bool] = None
    dhuhr: Optional[bool] = None
    asr: Optional[bool] = None
    maghrib: Optional[bool] = None
    isha: Optional[bool] = None
    tilawah: Optional[bool] = None
    sedekah: Optional[bool] = None
    notes: Optional[str] = None

class QuizQuestion(BaseModel):
    id: str
    question: str
    options: List[str]
    correct_answer: int
    category: str
    explanation: str
    difficulty: str

class QuizScoreSubmit(BaseModel):
    score: int
    total_questions: int
    category: str
    time_taken: int  # in seconds

class QuizScore(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    score: int
    total_questions: int
    percentage: float
    category: str
    time_taken: int
    created_at: datetime = Field(default_factory=datetime.utcnow)

class HistoryEvent(BaseModel):
    id: str
    year: str
    year_hijri: str
    title: str
    title_en: str
    description: str
    description_en: str
    era: str
    importance: str

class CalendarDay(BaseModel):
    gregorian_date: str
    hijri_date: str
    hijri_month: str
    hijri_year: str
    is_special: bool
    special_event: Optional[str] = None
    special_event_en: Optional[str] = None

# ==================== ISLAMIC HISTORY DATA ====================

ISLAMIC_HISTORY = [
    {
        "id": "1",
        "year": "570 M",
        "year_hijri": "53 SH",
        "title": "Kelahiran Nabi Muhammad SAW",
        "title_en": "Birth of Prophet Muhammad SAW",
        "description": "Nabi Muhammad SAW lahir di Mekah pada tahun Gajah. Beliau lahir sebagai yatim karena ayahnya Abdullah wafat sebelum kelahirannya.",
        "description_en": "Prophet Muhammad SAW was born in Mecca in the Year of the Elephant. He was born an orphan as his father Abdullah passed away before his birth.",
        "era": "Masa Kenabian",
        "importance": "high"
    },
    {
        "id": "2",
        "year": "610 M",
        "year_hijri": "13 SH",
        "title": "Turunnya Wahyu Pertama",
        "title_en": "First Revelation",
        "description": "Wahyu pertama turun di Gua Hira. Malaikat Jibril menyampaikan ayat pertama dari Surah Al-Alaq kepada Nabi Muhammad SAW.",
        "description_en": "The first revelation descended in Cave Hira. Angel Gabriel delivered the first verses of Surah Al-Alaq to Prophet Muhammad SAW.",
        "era": "Masa Kenabian",
        "importance": "high"
    },
    {
        "id": "3",
        "year": "622 M",
        "year_hijri": "1 H",
        "title": "Hijrah ke Madinah",
        "title_en": "Migration to Medina",
        "description": "Nabi Muhammad SAW dan para sahabat berhijrah dari Mekah ke Madinah. Peristiwa ini menjadi awal kalender Hijriyah.",
        "description_en": "Prophet Muhammad SAW and his companions migrated from Mecca to Medina. This event marks the beginning of the Islamic Hijri calendar.",
        "era": "Masa Kenabian",
        "importance": "high"
    },
    {
        "id": "4",
        "year": "624 M",
        "year_hijri": "2 H",
        "title": "Perang Badar",
        "title_en": "Battle of Badr",
        "description": "Pertempuran pertama antara umat Islam dan kaum Quraisy Mekah. Kemenangan gemilang bagi umat Islam meskipun kalah jumlah.",
        "description_en": "The first battle between Muslims and the Quraysh of Mecca. A glorious victory for Muslims despite being outnumbered.",
        "era": "Masa Kenabian",
        "importance": "high"
    },
    {
        "id": "5",
        "year": "630 M",
        "year_hijri": "8 H",
        "title": "Pembebasan Mekah (Fathu Makkah)",
        "title_en": "Conquest of Mecca",
        "description": "Nabi Muhammad SAW dan 10.000 pasukan Muslim memasuki Mekah tanpa pertumpahan darah. Ka'bah dibersihkan dari berhala.",
        "description_en": "Prophet Muhammad SAW and 10,000 Muslim troops entered Mecca without bloodshed. The Ka'bah was cleansed of idols.",
        "era": "Masa Kenabian",
        "importance": "high"
    },
    {
        "id": "6",
        "year": "632 M",
        "year_hijri": "11 H",
        "title": "Wafatnya Nabi Muhammad SAW",
        "title_en": "Death of Prophet Muhammad SAW",
        "description": "Nabi Muhammad SAW wafat di Madinah setelah menyampaikan Khutbah Wada' (Haji Perpisahan).",
        "description_en": "Prophet Muhammad SAW passed away in Medina after delivering the Farewell Sermon during his final pilgrimage.",
        "era": "Masa Kenabian",
        "importance": "high"
    },
    {
        "id": "7",
        "year": "632-634 M",
        "year_hijri": "11-13 H",
        "title": "Kekhalifahan Abu Bakar As-Siddiq",
        "title_en": "Caliphate of Abu Bakr As-Siddiq",
        "description": "Khalifah pertama yang menyatukan Arabia dan mengkompilasi mushaf Al-Quran pertama.",
        "description_en": "The first Caliph who united Arabia and compiled the first complete Quran manuscript.",
        "era": "Khulafaur Rasyidin",
        "importance": "high"
    },
    {
        "id": "8",
        "year": "634-644 M",
        "year_hijri": "13-23 H",
        "title": "Kekhalifahan Umar bin Khattab",
        "title_en": "Caliphate of Umar ibn Al-Khattab",
        "description": "Masa ekspansi terbesar Islam. Pembebasan Yerusalem, Persia, dan Mesir. Pendirian kota Basra dan Kufa.",
        "description_en": "The greatest period of Islamic expansion. Liberation of Jerusalem, Persia, and Egypt. Founding of Basra and Kufa.",
        "era": "Khulafaur Rasyidin",
        "importance": "high"
    },
    {
        "id": "9",
        "year": "644-656 M",
        "year_hijri": "23-35 H",
        "title": "Kekhalifahan Utsman bin Affan",
        "title_en": "Caliphate of Uthman ibn Affan",
        "description": "Standardisasi mushaf Al-Quran dan pembangunan angkatan laut Islam pertama.",
        "description_en": "Standardization of the Quran manuscript and establishment of the first Islamic navy.",
        "era": "Khulafaur Rasyidin",
        "importance": "high"
    },
    {
        "id": "10",
        "year": "656-661 M",
        "year_hijri": "35-40 H",
        "title": "Kekhalifahan Ali bin Abi Thalib",
        "title_en": "Caliphate of Ali ibn Abi Talib",
        "description": "Khalifah keempat yang terkenal dengan keadilan dan ilmunya. Pemindahan ibukota ke Kufa.",
        "description_en": "The fourth Caliph known for his justice and knowledge. Capital moved to Kufa.",
        "era": "Khulafaur Rasyidin",
        "importance": "high"
    },
    {
        "id": "11",
        "year": "750-1258 M",
        "year_hijri": "132-656 H",
        "title": "Kekhalifahan Abbasiyah",
        "title_en": "Abbasid Caliphate",
        "description": "Masa keemasan Islam. Baghdad menjadi pusat ilmu pengetahuan, dengan Baitul Hikmah sebagai perpustakaan terbesar dunia.",
        "description_en": "The Golden Age of Islam. Baghdad became the center of knowledge, with the House of Wisdom as the world's largest library.",
        "era": "Masa Keemasan",
        "importance": "high"
    },
    {
        "id": "12",
        "year": "813-833 M",
        "year_hijri": "198-218 H",
        "title": "Khalifah Al-Ma'mun & Gerakan Penerjemahan",
        "title_en": "Caliph Al-Ma'mun & Translation Movement",
        "description": "Penerjemahan besar-besaran karya Yunani, Persia, dan India ke bahasa Arab. Puncak perkembangan ilmu pengetahuan Islam.",
        "description_en": "Massive translation of Greek, Persian, and Indian works into Arabic. Peak of Islamic scientific development.",
        "era": "Masa Keemasan",
        "importance": "high"
    },
    {
        "id": "13",
        "year": "1099 M",
        "year_hijri": "492 H",
        "title": "Perang Salib Pertama",
        "title_en": "First Crusade",
        "description": "Pasukan Salib merebut Yerusalem. Awal dari serangkaian Perang Salib yang berlangsung selama dua abad.",
        "description_en": "Crusaders captured Jerusalem. Beginning of the Crusades that lasted for two centuries.",
        "era": "Masa Keemasan",
        "importance": "medium"
    },
    {
        "id": "14",
        "year": "1187 M",
        "year_hijri": "583 H",
        "title": "Shalahuddin Al-Ayyubi Membebaskan Yerusalem",
        "title_en": "Saladin Liberates Jerusalem",
        "description": "Sultan Shalahuddin Al-Ayyubi merebut kembali Yerusalem dari Pasukan Salib dengan penuh kemuliaan dan belas kasihan.",
        "description_en": "Sultan Saladin recaptured Jerusalem from the Crusaders with honor and mercy.",
        "era": "Masa Keemasan",
        "importance": "high"
    },
    {
        "id": "15",
        "year": "1453 M",
        "year_hijri": "857 H",
        "title": "Pembebasan Konstantinopel",
        "title_en": "Conquest of Constantinople",
        "description": "Sultan Muhammad Al-Fatih menaklukkan Konstantinopel, mengakhiri Kekaisaran Romawi Timur dan memenuhi sabda Nabi.",
        "description_en": "Sultan Mehmed the Conqueror conquered Constantinople, ending the Eastern Roman Empire and fulfilling the Prophet's prophecy.",
        "era": "Masa Keemasan",
        "importance": "high"
    }
]

# ==================== SPECIAL ISLAMIC DATES ====================

SPECIAL_ISLAMIC_DATES = {
    "1-1": {"id": "newyear", "name": "Tahun Baru Hijriyah", "name_en": "Islamic New Year"},
    "1-10": {"id": "ashura", "name": "Hari Asyura", "name_en": "Day of Ashura"},
    "3-12": {"id": "mawlid", "name": "Maulid Nabi Muhammad SAW", "name_en": "Prophet's Birthday"},
    "7-27": {"id": "isra", "name": "Isra Mi'raj", "name_en": "Night Journey"},
    "8-15": {"id": "nisfu", "name": "Nisfu Sya'ban", "name_en": "Mid-Sha'ban"},
    "9-1": {"id": "ramadan", "name": "Awal Ramadhan", "name_en": "Start of Ramadan"},
    "9-17": {"id": "badr", "name": "Peringatan Perang Badar", "name_en": "Battle of Badr Commemoration"},
    "9-21": {"id": "lailatul_qadr_start", "name": "Malam Ganjil Lailatul Qadr", "name_en": "Odd Nights of Laylat al-Qadr"},
    "10-1": {"id": "eid_fitr", "name": "Idul Fitri", "name_en": "Eid al-Fitr"},
    "12-8": {"id": "tarwiyah", "name": "Hari Tarwiyah", "name_en": "Day of Tarwiyah"},
    "12-9": {"id": "arafah", "name": "Hari Arafah", "name_en": "Day of Arafah"},
    "12-10": {"id": "eid_adha", "name": "Idul Adha", "name_en": "Eid al-Adha"},
    "12-11": {"id": "tasyrik1", "name": "Hari Tasyrik", "name_en": "Days of Tashreeq"},
}

# ==================== HELPER FUNCTIONS ====================

async def get_ai_daily_verse(language: str = "id") -> dict:
    """Generate AI-curated daily verse with spiritual reflection"""
    try:
        # First, get a random verse from Quran API
        async with httpx.AsyncClient() as client:
            # Get random surah (1-114) and random ayah
            surah_num = random.randint(1, 114)
            surah_response = await client.get(f"https://api.quran.com/api/v4/chapters/{surah_num}")
            surah_data = surah_response.json()
            verses_count = surah_data['chapter']['verses_count']
            verse_num = random.randint(1, min(verses_count, 20))  # Limit to first 20 verses
            
            # Get verse details
            verse_response = await client.get(
                f"https://api.quran.com/api/v4/verses/by_key/{surah_num}:{verse_num}",
                params={"translations": "33", "fields": "text_uthmani"}  # 33 is Indonesian translation
            )
            verse_data = verse_response.json()
            
            arabic_text = verse_data['verse']['text_uthmani']
            
            # Get translation
            trans_response = await client.get(
                f"https://api.quran.com/api/v4/quran/translations/33",
                params={"verse_key": f"{surah_num}:{verse_num}"}
            )
            trans_data = trans_response.json()
            translation = trans_data['translations'][0]['text'] if trans_data['translations'] else ""
            
            surah_name = surah_data['chapter']['name_simple']
        
        # Generate spiritual reflection using AI
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"daily-verse-{datetime.now().strftime('%Y%m%d')}",
            system_message="""You are a knowledgeable Islamic scholar who provides thoughtful spiritual reflections on Quran verses. 
            Provide brief, meaningful reflections that help Muslims connect with the verse's wisdom in their daily lives.
            Be respectful, insightful, and practical."""
        ).with_model("openai", "gpt-4o")
        
        prompt_lang = "Indonesian" if language == "id" else "English"
        user_message = UserMessage(
            text=f"""Please provide a brief spiritual reflection (2-3 sentences) for this Quran verse in {prompt_lang}:

Surah: {surah_name}
Verse {verse_num}: {translation}

Also identify the main theme of this verse in one word (like: Patience, Faith, Gratitude, Mercy, etc.)

Format your response as:
THEME: [one word theme]
REFLECTION: [your reflection]"""
        )
        
        response = await chat.send_message(user_message)
        
        # Parse response
        theme = "Faith"
        reflection = response
        
        if "THEME:" in response and "REFLECTION:" in response:
            parts = response.split("REFLECTION:")
            theme_part = parts[0].replace("THEME:", "").strip()
            reflection = parts[1].strip()
            theme = theme_part
        
        return {
            "id": f"{surah_num}:{verse_num}",
            "verse_arabic": arabic_text,
            "verse_translation": translation.replace("<sup foot_note=", "").split(">")[0] if "<sup" in translation else translation,
            "surah_name": surah_name,
            "surah_number": surah_num,
            "verse_number": verse_num,
            "spiritual_reflection": reflection,
            "theme": theme,
            "language": language
        }
    except Exception as e:
        logger.error(f"Error getting AI daily verse: {e}")
        # Fallback verse
        return {
            "id": "2:286",
            "verse_arabic": "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا",
            "verse_translation": "Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya." if language == "id" else "Allah does not burden a soul beyond that it can bear.",
            "surah_name": "Al-Baqarah",
            "surah_number": 2,
            "verse_number": 286,
            "spiritual_reflection": "Allah mengetahui batas kemampuan kita dan tidak akan memberikan ujian yang tidak mampu kita hadapi." if language == "id" else "Allah knows our limits and will not give us trials we cannot handle.",
            "theme": "Mercy",
            "language": language
        }

async def generate_quiz_questions(category: str, count: int = 5, language: str = "id") -> List[dict]:
    """Generate AI-powered quiz questions"""
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"quiz-{category}-{datetime.now().strftime('%Y%m%d%H%M')}",
            system_message="""You are an Islamic education expert creating quiz questions. 
            Create engaging, educational questions that are accurate according to Islamic teachings.
            Questions should be suitable for general Muslim audience."""
        ).with_model("openai", "gpt-4o")
        
        lang_text = "Indonesian" if language == "id" else "English"
        category_map = {
            "fiqh": "Islamic Jurisprudence (Fiqh) - prayer, fasting, zakat, hajj rules",
            "sejarah": "Islamic History - Prophet's life, companions, caliphates",
            "quran": "Quran Knowledge - surahs, verses, meanings",
            "akhlak": "Islamic Ethics and Morals (Akhlak)",
            "tauhid": "Islamic Monotheism (Tauhid) and Aqeedah"
        }
        
        category_desc = category_map.get(category.lower(), category)
        
        user_message = UserMessage(
            text=f"""Generate {count} multiple choice quiz questions about {category_desc} in {lang_text}.

Format each question exactly like this:
Q1: [Question text]
A) [Option A]
B) [Option B]
C) [Option C]
D) [Option D]
CORRECT: [A/B/C/D]
EXPLANATION: [Brief explanation why this is correct]
DIFFICULTY: [easy/medium/hard]

Make sure questions are educational and accurate according to Islamic teachings."""
        )
        
        response = await chat.send_message(user_message)
        
        # Parse questions
        questions = []
        current_q = {}
        lines = response.strip().split('\n')
        
        for line in lines:
            line = line.strip()
            if line.startswith('Q') and ':' in line:
                if current_q and 'question' in current_q:
                    questions.append(current_q)
                current_q = {'question': line.split(':', 1)[1].strip(), 'options': []}
            elif line.startswith('A)'):
                current_q['options'].append(line[2:].strip())
            elif line.startswith('B)'):
                current_q['options'].append(line[2:].strip())
            elif line.startswith('C)'):
                current_q['options'].append(line[2:].strip())
            elif line.startswith('D)'):
                current_q['options'].append(line[2:].strip())
            elif line.startswith('CORRECT:'):
                answer = line.split(':')[1].strip().upper()
                answer_map = {'A': 0, 'B': 1, 'C': 2, 'D': 3}
                current_q['correct_answer'] = answer_map.get(answer, 0)
            elif line.startswith('EXPLANATION:'):
                current_q['explanation'] = line.split(':', 1)[1].strip()
            elif line.startswith('DIFFICULTY:'):
                current_q['difficulty'] = line.split(':')[1].strip().lower()
        
        if current_q and 'question' in current_q:
            questions.append(current_q)
        
        # Format final questions
        result = []
        for i, q in enumerate(questions[:count]):
            result.append({
                "id": str(uuid.uuid4()),
                "question": q.get('question', ''),
                "options": q.get('options', ['A', 'B', 'C', 'D']),
                "correct_answer": q.get('correct_answer', 0),
                "category": category,
                "explanation": q.get('explanation', ''),
                "difficulty": q.get('difficulty', 'medium')
            })
        
        return result
        
    except Exception as e:
        logger.error(f"Error generating quiz questions: {e}")
        # Return fallback questions
        return [{
            "id": str(uuid.uuid4()),
            "question": "Berapa jumlah rakaat sholat Subuh?" if language == "id" else "How many rakaat are in Fajr prayer?",
            "options": ["2 rakaat", "3 rakaat", "4 rakaat", "5 rakaat"],
            "correct_answer": 0,
            "category": category,
            "explanation": "Sholat Subuh terdiri dari 2 rakaat fardhu." if language == "id" else "Fajr prayer consists of 2 obligatory rakaat.",
            "difficulty": "easy"
        }]

# ==================== API ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "JavaIslam API - Bismillah"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Prayer Times
@api_router.get("/prayer-times")
async def get_prayer_times(lat: float, lng: float, method: int = 2):
    """Get prayer times based on location using Aladhan API"""
    try:
        today = datetime.now()
        date_str = today.strftime("%d-%m-%Y")
        async with httpx.AsyncClient(follow_redirects=True, timeout=30.0) as client:
            response = await client.get(
                f"https://api.aladhan.com/v1/timings/{date_str}",
                params={
                    "latitude": lat,
                    "longitude": lng,
                    "method": method
                }
            )
            data = response.json()
            
            if data.get('code') == 200:
                timings = data['data']['timings']
                date_info = data['data']['date']
                
                return {
                    "date": date_info['readable'],
                    "hijri_date": f"{date_info['hijri']['day']} {date_info['hijri']['month']['en']} {date_info['hijri']['year']} H",
                    "hijri_date_ar": f"{date_info['hijri']['day']} {date_info['hijri']['month']['ar']} {date_info['hijri']['year']} هـ",
                    "timings": {
                        "Fajr": timings['Fajr'],
                        "Sunrise": timings['Sunrise'],
                        "Dhuhr": timings['Dhuhr'],
                        "Asr": timings['Asr'],
                        "Maghrib": timings['Maghrib'],
                        "Isha": timings['Isha']
                    },
                    "meta": data['data']['meta']
                }
            else:
                raise HTTPException(status_code=400, detail="Failed to fetch prayer times")
    except Exception as e:
        logger.error(f"Error fetching prayer times: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Daily Verse
@api_router.get("/daily-verse")
async def get_daily_verse(language: str = "id"):
    """Get AI-curated daily verse with spiritual reflection"""
    verse = await get_ai_daily_verse(language)
    return verse

# Ibadah Tracker
@api_router.get("/tracker/{date_str}")
async def get_tracker(date_str: str):
    """Get ibadah tracker for a specific date"""
    tracker = await db.ibadah_tracker.find_one({"date": date_str})
    if tracker:
        tracker['_id'] = str(tracker['_id'])
        return tracker
    return {
        "id": str(uuid.uuid4()),
        "date": date_str,
        "fajr": False,
        "dhuhr": False,
        "asr": False,
        "maghrib": False,
        "isha": False,
        "tilawah": False,
        "sedekah": False,
        "notes": None
    }

@api_router.post("/tracker/{date_str}")
async def update_tracker(date_str: str, update: IbadahTrackerUpdate):
    """Update ibadah tracker for a specific date"""
    existing = await db.ibadah_tracker.find_one({"date": date_str})
    
    update_data = {k: v for k, v in update.dict().items() if v is not None}
    update_data['updated_at'] = datetime.utcnow()
    
    if existing:
        await db.ibadah_tracker.update_one(
            {"date": date_str},
            {"$set": update_data}
        )
        updated = await db.ibadah_tracker.find_one({"date": date_str})
        updated['_id'] = str(updated['_id'])
        return updated
    else:
        new_tracker = IbadahTracker(date=date_str, **update_data)
        await db.ibadah_tracker.insert_one(new_tracker.dict())
        return new_tracker.dict()

@api_router.get("/tracker-history")
async def get_tracker_history(days: int = 30):
    """Get tracker history for the last N days"""
    trackers = await db.ibadah_tracker.find().sort("date", -1).limit(days).to_list(days)
    for t in trackers:
        t['_id'] = str(t['_id'])
    return trackers

# Quiz
@api_router.get("/quiz/questions")
async def get_quiz_questions(category: str = "fiqh", count: int = 5, language: str = "id"):
    """Get AI-generated quiz questions"""
    questions = await generate_quiz_questions(category, count, language)
    return {"questions": questions, "category": category}

@api_router.post("/quiz/score")
async def submit_quiz_score(score_data: QuizScoreSubmit):
    """Submit quiz score"""
    percentage = (score_data.score / score_data.total_questions) * 100 if score_data.total_questions > 0 else 0
    score = QuizScore(
        score=score_data.score,
        total_questions=score_data.total_questions,
        percentage=percentage,
        category=score_data.category,
        time_taken=score_data.time_taken
    )
    await db.quiz_scores.insert_one(score.dict())
    return score

@api_router.get("/quiz/leaderboard")
async def get_quiz_leaderboard(category: str = None, limit: int = 10):
    """Get quiz leaderboard"""
    query = {"category": category} if category else {}
    scores = await db.quiz_scores.find(query).sort("percentage", -1).limit(limit).to_list(limit)
    for s in scores:
        s['_id'] = str(s['_id'])
    return scores

# Islamic History
@api_router.get("/history-timeline")
async def get_history_timeline(era: str = None):
    """Get Islamic history timeline"""
    if era:
        return [h for h in ISLAMIC_HISTORY if h['era'].lower() == era.lower()]
    return ISLAMIC_HISTORY

# Calendar
@api_router.get("/calendar/{year}/{month}")
async def get_calendar(year: int, month: int):
    """Get calendar data for a specific month with Hijri dates"""
    try:
        # The calendar endpoint seems to be unreliable, so let's build calendar data
        # by getting individual day timings for the month
        import calendar as cal
        
        # Get number of days in the month
        days_in_month = cal.monthrange(year, month)[1]
        calendar_data = []
        
        async with httpx.AsyncClient(timeout=60.0) as client:
            # Get first day to understand the pattern
            first_date = f"{1:02d}-{month:02d}-{year}"
            response = await client.get(
                f"https://api.aladhan.com/v1/timings/{first_date}",
                params={
                    "latitude": -6.2088,  # Default to Jakarta
                    "longitude": 106.8456
                }
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('code') == 200 and data.get('data'):
                    sample_date_info = data['data']['date']
                    
                    # Build calendar data for the month
                    for day in range(1, days_in_month + 1):
                        # Estimate hijri date based on first day
                        hijri_day = sample_date_info['hijri']['day']
                        hijri_month_num = sample_date_info['hijri']['month']['number']
                        hijri_year = sample_date_info['hijri']['year']
                        
                        # Simple approximation (not perfectly accurate but functional)
                        estimated_hijri_day = int(hijri_day) + (day - 1)
                        hijri_month_info = sample_date_info['hijri']['month']
                        
                        # Adjust for month overflow (simplified)
                        if estimated_hijri_day > 30:
                            estimated_hijri_day = estimated_hijri_day - 30
                            # This is a simplified calculation
                        
                        # Check for special dates
                        hijri_key = f"{hijri_month_num}-{estimated_hijri_day}"
                        special = SPECIAL_ISLAMIC_DATES.get(hijri_key)
                        
                        # Get weekday
                        date_obj = datetime(year, month, day)
                        weekday = date_obj.strftime("%A")
                        
                        calendar_data.append({
                            "gregorian_date": f"{year}-{month:02d}-{day:02d}",
                            "hijri_date": str(estimated_hijri_day),
                            "hijri_month": hijri_month_info['en'],
                            "hijri_month_ar": hijri_month_info['ar'],
                            "hijri_year": hijri_year,
                            "is_special": special is not None,
                            "special_event": special['name'] if special else None,
                            "special_event_en": special['name_en'] if special else None,
                            "weekday": weekday
                        })
                    
                    return {
                        "year": year,
                        "month": month,
                        "days": calendar_data,
                        "note": "Calendar generated using estimated Hijri dates"
                    }
            
        # If all else fails, provide a minimal calendar
        logger.warning(f"Falling back to minimal calendar for {year}/{month}")
        
        calendar_data = []
        for day in range(1, days_in_month + 1):
            date_obj = datetime(year, month, day)
            weekday = date_obj.strftime("%A")
            
            calendar_data.append({
                "gregorian_date": f"{year}-{month:02d}-{day:02d}",
                "hijri_date": "N/A",
                "hijri_month": "N/A",
                "hijri_month_ar": "N/A",
                "hijri_year": "N/A",
                "is_special": False,
                "special_event": None,
                "special_event_en": None,
                "weekday": weekday
            })
        
        return {
            "year": year,
            "month": month,
            "days": calendar_data,
            "note": "Basic calendar - external Islamic calendar service unavailable"
        }
                
    except Exception as e:
        logger.error(f"Error fetching calendar: {e}")
        raise HTTPException(status_code=500, detail=f"Calendar service error: {str(e)}")

# Quran Surahs
@api_router.get("/quran/surahs")
async def get_surahs():
    """Get list of all surahs"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get("https://api.quran.com/api/v4/chapters")
            data = response.json()
            return data['chapters']
    except Exception as e:
        logger.error(f"Error fetching surahs: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/quran/surah/{surah_number}")
async def get_surah_detail(surah_number: int):
    """Get surah details with verses"""
    try:
        async with httpx.AsyncClient() as client:
            # Get surah info
            surah_response = await client.get(f"https://api.quran.com/api/v4/chapters/{surah_number}")
            surah_data = surah_response.json()
            
            # Get verses with translation (33 is Indonesian)
            verses_response = await client.get(
                f"https://api.quran.com/api/v4/verses/by_chapter/{surah_number}",
                params={
                    "translations": "33",
                    "fields": "text_uthmani",
                    "per_page": 300
                }
            )
            verses_data = verses_response.json()
            
            return {
                "surah": surah_data['chapter'],
                "verses": verses_data['verses'],
                "pagination": verses_data['pagination']
            }
    except Exception as e:
        logger.error(f"Error fetching surah: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/quran/verse/{verse_key}/audio")
async def get_verse_audio(verse_key: str, reciter: int = 7):
    """Get audio URL for a specific verse"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://api.quran.com/api/v4/recitations/{reciter}/by_ayah/{verse_key}"
            )
            data = response.json()
            
            if data.get('audio_files'):
                audio_file = data['audio_files'][0]
                return {
                    "verse_key": verse_key,
                    "audio_url": f"https://verses.quran.com/{audio_file['url']}",
                    "reciter_id": reciter
                }
            else:
                raise HTTPException(status_code=404, detail="Audio not found")
    except Exception as e:
        logger.error(f"Error fetching audio: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
