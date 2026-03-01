"""
올림픽 육상 100m - 남녀 통합 Top N 분석
"Top 100으로 하면 여자도 나올까?" 에 대한 답

결론: 안 나옵니다. Top 1000으로 해도 안 나옵니다.
"""

# ============================================================
# 실제 데이터 기반 (출처: alltime-athletics.com, World Athletics)
# ============================================================

# 남자 100m 역대 기록 - 상위 기록들 (개인 최고 기준)
men_top_records = [
    (9.58, "Usain Bolt", "JAM"),
    (9.69, "Tyson Gay", "USA"),
    (9.69, "Yohan Blake", "JAM"),
    (9.72, "Asafa Powell", "JAM"),
    (9.74, "Justin Gatlin", "USA"),
    (9.75, "Kishane Thompson", "JAM"),
    (9.76, "Christian Coleman", "USA"),
    (9.76, "Trayvon Bromell", "USA"),
    (9.76, "Fred Kerley", "USA"),
    (9.77, "Ferdinand Omanyala", "KEN"),
    (9.77, "Oblique Seville", "JAM"),
    (9.78, "Nesta Carter", "JAM"),
    (9.79, "Maurice Greene", "USA"),
    (9.79, "Noah Lyles", "USA"),
    (9.79, "Kenneth Bednarek", "USA"),
    (9.80, "Steve Mullings", "JAM"),
    (9.80, "Lamont Marcell Jacobs", "ITA"),
    (9.81, "Richard Thompson", "TTO"),
    (9.82, "Akani Simbine", "RSA"),
    (9.82, "Bryan Levell", "JAM"),
    (9.82, "Courtney Lindsey", "USA"),
    (9.83, "Su Bingtian", "CHN"),
    (9.83, "Ronnie Baker", "USA"),
]

# 여자 100m 역대 기록 - 상위 기록들 (개인 최고 기준)
women_top_records = [
    (10.49, "Florence Griffith-Joyner", "USA"),  # 바람 논란 있음
    (10.54, "Elaine Thompson-Herah", "JAM"),
    (10.60, "Shelly-Ann Fraser-Pryce", "JAM"),
    (10.61, "Melissa Jefferson-Wooden", "USA"),
    (10.64, "Carmelita Jeter", "USA"),
    (10.65, "Marion Jones", "USA"),
    (10.65, "Shericka Jackson", "JAM"),
    (10.65, "Sha'Carri Richardson", "USA"),
    (10.72, "Marie-Josée Ta Lou-Smith", "CIV"),
    (10.72, "Julien Alfred", "LCA"),
    (10.73, "Christine Arron", "FRA"),
    (10.74, "Merlene Ottey", "JAM"),
    (10.74, "English Gardner", "USA"),
    (10.76, "Evelyn Ashford", "USA"),
    (10.76, "Veronica Campbell-Brown", "JAM"),
    (10.76, "Tina Clayton", "JAM"),
    (10.77, "Irina Privalova", "RUS"),
    (10.77, "Ivet Lalova-Collio", "BUL"),
    (10.77, "Jacious Sears", "USA"),
]

# 다른 종목 세계기록 비교 (남자 vs 여자)
events_comparison = [
    # (종목, 남자기록, 여자기록, 단위, 낮을수록좋음?)
    ("100m", 9.58, 10.49, "초", True),
    ("200m", 19.19, 21.34, "초", True),
    ("400m", 43.03, 47.60, "초", True),
    ("800m", 100.91, 113.28, "초", True),    # 1:40.91 vs 1:53.28
    ("1500m", 206.00, 230.07, "초", True),   # 3:26.00 vs 3:50.07
    ("마라톤", 7219, 7801, "초", True),       # 2:00:35 vs 2:10:01 approx
    ("높이뛰기", 2.45, 2.09, "m", False),
    ("멀리뛰기", 8.95, 7.52, "m", False),
    ("세단뛰기", 18.29, 15.74, "m", False),
]


def print_header(title):
    print()
    print("=" * 60)
    print(f"  {title}")
    print("=" * 60)


def analyze_100m_top_n():
    """100m Top N 분석 - 여자가 포함되려면 N이 얼마나 커야 하는가?"""

    print_header("100m 스프린트: Top N에 여자가 나올까?")

    # 핵심 수치
    men_100th = 9.83  # 남자 100위 기록 (대략)
    women_1st = 10.49  # 여자 1위 기록 (Flo-Jo)
    women_1st_clean = 10.54  # 바람 논란 제외 시 (Thompson-Herah)

    gap = women_1st - men_100th

    print(f"\n남자 100위 기록:  {men_100th}초")
    print(f"여자 1위 기록:    {women_1st}초 (Griffith-Joyner, 바람 논란)")
    print(f"여자 1위 기록:    {women_1st_clean}초 (Thompson-Herah, 논란 없는 기록)")
    print(f"\n격차: {gap:.2f}초 (남자 100위 vs 여자 1위)")
    print()

    # 10초 벽 돌파한 남자 선수 수: 200명 이상
    men_sub10 = 200  # 보수적 추정

    print(f"10초 벽을 깬 남자 선수 수: {men_sub10}명 이상")
    print(f"여자 세계기록(10.49초)보다 빠른 남자: {men_sub10}명 이상")
    print()

    # Top N 시뮬레이션
    print("-" * 50)
    print(f"{'Top N':>10} | {'남자 N위 기록(추정)':>18} | {'여자 포함?':>10}")
    print("-" * 50)

    thresholds = [
        (10, "~9.74초", False),
        (25, "~9.77초", False),
        (50, "~9.80초", False),
        (100, "~9.83초", False),
        (200, "~9.93초", False),
        (500, "~10.05초", False),
        (1000, "~10.20초", False),
        (2000, "~10.40초", False),
        (3000, "~10.50초", "겨우 1명?"),
    ]

    for n, time_est, included in thresholds:
        status = "포함" if included else "❌ 불포함"
        if isinstance(included, str):
            status = f"⚠️  {included}"
        print(f"{n:>10} | {time_est:>18} | {status:>10}")

    print("-" * 50)
    print()
    print("💡 결론: Top 100은커녕, Top 2000으로 해도 여자 선수가")
    print("   포함되기 어렵습니다. 약 Top 3000 이상이 되어야")
    print("   Flo-Jo(10.49초)가 겨우 포함될 수 있습니다.")


def analyze_gap_by_event():
    """종목별 남녀 기록 격차 분석"""

    print_header("종목별 남녀 세계기록 격차")
    print()
    print(f"{'종목':>10} | {'남자 WR':>10} | {'여자 WR':>10} | {'격차(%)':>8}")
    print("-" * 50)

    for event, men_wr, women_wr, unit, lower_is_better in events_comparison:
        if lower_is_better:
            gap_pct = ((women_wr - men_wr) / men_wr) * 100
        else:
            gap_pct = ((men_wr - women_wr) / men_wr) * 100

        if unit == "초" and men_wr > 200:
            men_str = f"{int(men_wr//60)}:{men_wr%60:05.2f}"
            women_str = f"{int(women_wr//60)}:{women_wr%60:05.2f}"
        elif unit == "m":
            men_str = f"{men_wr}m"
            women_str = f"{women_wr}m"
        else:
            men_str = f"{men_wr}{unit}"
            women_str = f"{women_wr}{unit}"

        print(f"{event:>10} | {men_str:>10} | {women_str:>10} | {gap_pct:>7.1f}%")

    print("-" * 50)
    print()
    print("📊 평균적으로 약 10~15% 정도의 격차가 존재합니다.")
    print("   이 격차는 1980년대 이후 거의 좁혀지지 않고 있습니다.")


def analyze_where_women_rank():
    """여자 세계기록이 남자 순위에서 어디에 위치하는지"""

    print_header("여자 세계기록 보유자의 남자 순위 환산")
    print()

    comparisons = [
        ("100m", "Griffith-Joyner", 10.49, "Top 3000+ 밖"),
        ("200m", "Griffith-Joyner", 21.34, "Top 5000+ 밖"),
        ("높이뛰기", "Kostadinova", 2.09, "남자 고등부 수준"),
        ("멀리뛰기", "Chistyakova", 7.52, "남자 Top 500+ 밖"),
    ]

    for event, athlete, record, ranking in comparisons:
        print(f"  {event}: {athlete} ({record})")
        print(f"    → 남자 통합 순위: {ranking}")
        print()


def print_visual_gap():
    """시각적으로 격차를 보여주기"""

    print_header("100m 기록 시각적 비교 (=은 0.01초)")
    print()

    records = [
        ("남자 WR", 9.58, "Bolt"),
        ("남자 50위", 9.80, ""),
        ("남자 100위", 9.83, ""),
        ("남자 200위", 9.93, ""),
        ("남자 500위", 10.05, "(추정)"),
        ("남자 1000위", 10.20, "(추정)"),
        ("여자 WR", 10.49, "Flo-Jo ⭐"),
        ("여자 2위", 10.54, "Thompson-Herah"),
    ]

    base = 9.50
    for label, time, note in records:
        bar_len = int((time - base) * 100)
        bar = "█" * bar_len
        gender = "🔵" if "남자" in label else "🔴"
        print(f"  {gender} {label:>10} | {bar} {time:.2f}초 {note}")

    print()
    print(f"  {'':>13} |{'':>1}9.50{'':>9}9.80{'':>9}10.10{'':>8}10.40{'':>4}")


def main():
    print()
    print("╔══════════════════════════════════════════════════════╗")
    print("║     🏃 올림픽 육상 남녀 기록 비교 분석 🏃‍♀️            ║")
    print("║     \"Top 100으로 하면 여자도 나올까?\"              ║")
    print("╚══════════════════════════════════════════════════════╝")

    analyze_100m_top_n()
    analyze_gap_by_event()
    analyze_where_women_rank()
    print_visual_gap()

    print_header("최종 결론")
    print("""
  Q: Top 100으로 하면 여자도 나올까?
  A: ❌ 절대 안 나옵니다.

  - Top 100: 남자 9.83초까지 → 여자 세계기록(10.49초)과 0.66초 차이
  - Top 500: 남자 ~10.05초까지 → 아직도 안 나옴
  - Top 1000: 남자 ~10.20초까지 → 여전히 안 나옴
  - Top 3000+: 남자 ~10.50초까지 → 겨우 Flo-Jo 1명 포함 가능

  10초 벽을 깬 남자 선수만 200명 이상인데,
  여자 세계기록(10.49초)은 그 벽에서도 한참 멀습니다.

  ⚡ 100m에서 여자 1위가 남자 통합에 나오려면
     약 Top 3000 이상은 되어야 합니다.

  📌 이 격차는 대부분의 육상 종목에서 비슷하며,
     평균 약 10~15%의 차이가 존재합니다.
     이 격차는 1980년대 이후 거의 좁혀지지 않고 있습니다.
""")

    # 단, 여성이 우위이거나 대등한 종목
    print_header("참고: 여성이 남성과 대등하거나 우위인 종목들")
    print("""
  🏊 초장거리 오픈워터 수영 (영국해협 횡단 등)
     → 체지방이 부력과 보온에 유리하여 여성이 대등하거나 우위

  🔫 사격
     → 올림픽에서 남녀 혼합이었다가 분리됨
     → 2024 파리 올림픽에서 다시 혼합 종목 도입

  🐴 승마
     → 올림픽에서 남녀 구분 없이 경쟁하는 유일한 종목

  🧘 체조(유연성 관련)
     → 여자 종목에서 더 높은 수준의 기술 난이도
""")


if __name__ == "__main__":
    main()
