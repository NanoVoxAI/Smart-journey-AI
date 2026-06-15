import re


class IntentParser:

    def parse(self, text: str):

        text = text.lower()

        budget = self.extract_budget(text)

        priority = self.extract_priority(text)

        source = self.extract_source(text)

        destination = self.extract_destination(text)

        return {
            "source": source,
            "destination": destination,
            "budget": budget,
            "priority": priority
        }

    def extract_budget(self, text):

        match = re.search(r"\d+", text)

        if match:
            return int(match.group())

        return None

    def extract_priority(self, text):

        if "safe" in text:
            return "safety"

        if "cheap" in text:
            return "budget"

        return "balanced"

    def extract_source(self, text):

        match = re.search(
            r"from\s+(.*?)\s+to\s+",
            text
        )

        if match:
            return match.group(1).title()

        return None

    def extract_destination(self, text):

        match = re.search(
            r"to\s+(.*?)\s+under",
            text
        )

        if match:
            return match.group(1).title()

        return None

       