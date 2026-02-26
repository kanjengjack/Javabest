#!/usr/bin/env python3
"""
JavaIslam Backend API Testing Script
Testing all backend endpoints as specified in the test_result.md
"""

import asyncio
import aiohttp
import json
import sys
from datetime import datetime
from typing import Dict, Any, List

# Base URL from environment
BASE_URL = "https://islam-companion-5.preview.emergentagent.com/api"

class BackendTester:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.results = {
            "passed": 0,
            "failed": 0,
            "errors": [],
            "test_details": []
        }
    
    async def test_endpoint(self, method: str, endpoint: str, data: Dict = None, expected_status: int = 200, description: str = ""):
        """Test a single API endpoint"""
        url = f"{self.base_url}{endpoint}"
        print(f"\n🧪 Testing {method} {endpoint}")
        print(f"   Description: {description}")
        print(f"   URL: {url}")
        
        try:
            timeout = aiohttp.ClientTimeout(total=30)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                if method.upper() == "GET":
                    async with session.get(url) as response:
                        return await self._process_response(response, endpoint, expected_status, description)
                elif method.upper() == "POST":
                    headers = {"Content-Type": "application/json"}
                    async with session.post(url, json=data, headers=headers) as response:
                        return await self._process_response(response, endpoint, expected_status, description)
                else:
                    raise ValueError(f"Unsupported method: {method}")
                    
        except asyncio.TimeoutError:
            error_msg = f"❌ TIMEOUT: {endpoint} - Request timed out after 30 seconds"
            print(error_msg)
            self.results["failed"] += 1
            self.results["errors"].append(error_msg)
            self.results["test_details"].append({
                "endpoint": endpoint,
                "method": method,
                "status": "TIMEOUT",
                "error": "Request timed out"
            })
            return False
            
        except Exception as e:
            error_msg = f"❌ ERROR: {endpoint} - {str(e)}"
            print(error_msg)
            self.results["failed"] += 1
            self.results["errors"].append(error_msg)
            self.results["test_details"].append({
                "endpoint": endpoint,
                "method": method,
                "status": "ERROR",
                "error": str(e)
            })
            return False
    
    async def _process_response(self, response: aiohttp.ClientResponse, endpoint: str, expected_status: int, description: str) -> bool:
        """Process HTTP response and validate"""
        status_code = response.status
        
        try:
            response_text = await response.text()
            if response.content_type == 'application/json':
                response_data = json.loads(response_text)
            else:
                response_data = response_text
        except Exception as e:
            response_data = f"Failed to parse response: {e}"
        
        print(f"   Status: {status_code}")
        print(f"   Content-Type: {response.content_type}")
        
        # Log response preview (first 200 chars)
        response_preview = str(response_data)[:200]
        if len(str(response_data)) > 200:
            response_preview += "..."
        print(f"   Response Preview: {response_preview}")
        
        success = status_code == expected_status
        
        if success:
            print(f"✅ PASS: {endpoint}")
            self.results["passed"] += 1
            self.results["test_details"].append({
                "endpoint": endpoint,
                "status": "PASS",
                "status_code": status_code,
                "response_preview": response_preview
            })
        else:
            error_msg = f"❌ FAIL: {endpoint} - Expected status {expected_status}, got {status_code}"
            print(error_msg)
            self.results["failed"] += 1
            self.results["errors"].append(error_msg)
            self.results["test_details"].append({
                "endpoint": endpoint,
                "status": "FAIL",
                "status_code": status_code,
                "expected_status": expected_status,
                "response": response_data
            })
        
        return success
    
    async def run_all_tests(self):
        """Run comprehensive API tests"""
        print("🚀 Starting JavaIslam Backend API Tests")
        print(f"🌐 Base URL: {self.base_url}")
        print(f"🕐 Test Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 80)
        
        # Test 1: Root endpoint
        await self.test_endpoint(
            "GET", "/", 
            description="Root endpoint - should return welcome message"
        )
        
        # Test 2: Prayer times for Jakarta
        await self.test_endpoint(
            "GET", "/prayer-times?lat=-6.2088&lng=106.8456",
            description="Prayer times API for Jakarta coordinates"
        )
        
        # Test 3: Daily verse in Indonesian
        await self.test_endpoint(
            "GET", "/daily-verse?language=id",
            description="AI-curated daily verse in Indonesian"
        )
        
        # Test 4: Islamic history timeline
        await self.test_endpoint(
            "GET", "/history-timeline",
            description="Islamic history timeline data"
        )
        
        # Test 5: Quran surahs list
        await self.test_endpoint(
            "GET", "/quran/surahs",
            description="List of all 114 Quran surahs"
        )
        
        # Test 6: Al-Fatihah (Surah 1) details
        await self.test_endpoint(
            "GET", "/quran/surah/1",
            description="Al-Fatihah surah details with verses"
        )
        
        # Test 7: Today's ibadah tracker (GET)
        await self.test_endpoint(
            "GET", "/tracker/2026-02-26",
            description="Get today's ibadah tracker status"
        )
        
        # Test 8: Update ibadah tracker (POST)
        await self.test_endpoint(
            "POST", "/tracker/2026-02-26",
            data={"fajr": True},
            description="Update tracker - mark Fajr as completed"
        )
        
        # Test 9: Calendar for February 2026
        await self.test_endpoint(
            "GET", "/calendar/2026/2",
            description="Dual calendar data for February 2026"
        )
        
        # Additional API tests for completeness
        
        # Test 10: Quiz questions
        await self.test_endpoint(
            "GET", "/quiz/questions?category=fiqh&count=3&language=id",
            description="AI-generated quiz questions in Indonesian"
        )
        
        # Test 11: Quran verse audio
        await self.test_endpoint(
            "GET", "/quran/verse/1:1/audio",
            description="Audio URL for Al-Fatihah verse 1"
        )
        
        # Test 12: Prayer times with different method
        await self.test_endpoint(
            "GET", "/prayer-times?lat=21.4225&lng=39.8262&method=4",
            description="Prayer times for Mecca with Umm Al-Qura method"
        )
        
        # Test 13: History timeline filtered by era
        await self.test_endpoint(
            "GET", "/history-timeline?era=Masa Kenabian",
            description="Islamic history filtered by Prophetic era"
        )
        
        # Test 14: Daily verse in English
        await self.test_endpoint(
            "GET", "/daily-verse?language=en",
            description="AI-curated daily verse in English"
        )
        
        # Test 15: Another surah detail (Al-Baqarah)
        await self.test_endpoint(
            "GET", "/quran/surah/2",
            description="Al-Baqarah surah details"
        )
        
        print("\n" + "=" * 80)
        self._print_summary()
        
        return self.results
    
    def _print_summary(self):
        """Print test summary"""
        total_tests = self.results["passed"] + self.results["failed"]
        pass_rate = (self.results["passed"] / total_tests * 100) if total_tests > 0 else 0
        
        print("📊 TEST SUMMARY")
        print(f"   Total Tests: {total_tests}")
        print(f"   ✅ Passed: {self.results['passed']}")
        print(f"   ❌ Failed: {self.results['failed']}")
        print(f"   📈 Pass Rate: {pass_rate:.1f}%")
        
        if self.results["errors"]:
            print("\n🚨 FAILED TESTS:")
            for error in self.results["errors"]:
                print(f"   - {error}")
        
        print(f"\n🕐 Test Completed: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        if self.results["failed"] == 0:
            print("🎉 ALL TESTS PASSED!")
        else:
            print("⚠️  Some tests failed - check details above")


async def main():
    """Main test runner"""
    tester = BackendTester(BASE_URL)
    results = await tester.run_all_tests()
    
    # Return appropriate exit code
    exit_code = 0 if results["failed"] == 0 else 1
    sys.exit(exit_code)


if __name__ == "__main__":
    # Run the async tests
    asyncio.run(main())