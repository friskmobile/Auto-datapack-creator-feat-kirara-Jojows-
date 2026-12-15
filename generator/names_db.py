import random
import string

BANCO_NOMES = {
    "Brazil": (["Lucas", "Gabriel", "Matheus", "Pedro", "Vinicius", "Caio", "Rafael", "Bruno", "Gustavo", "Felipe"], ["Silva", "Santos", "Oliveira", "Souza", "Lima", "Costa", "Pereira", "Alves", "Gomes", "Ribeiro"]),
    "Argentina": (["Mateo", "Thiago", "Julián", "Lautaro", "Enzo", "Nicolás", "Facundo", "Valentín", "Franco", "Agustín"], ["Fernández", "González", "Rodríguez", "López", "Martínez", "Gómez", "Díaz", "Álvarez", "Romero", "Sosa"]),
    "England": (["Jude", "Cole", "Bukayo", "Phil", "Declan", "Harry", "Marcus", "Jack", "Trent", "Mason"], ["Smith", "Jones", "Taylor", "Brown", "Williams", "Wilson", "Johnson", "Davies", "Walker", "Wright"]),
    "Spain": (["Lamine", "Pedri", "Gavi", "Dani", "Álvaro", "Alejandro", "Pablo", "Carlos", "Ferran", "Mikel"], ["García", "Martínez", "López", "Sánchez", "Pérez", "Gómez", "Martín", "Jiménez", "Ruiz", "Hernández"]),
    "France": (["Kylian", "Antoine", "Ousmane", "Eduardo", "Aurélien", "William", "Theo", "Randal", "Bradley", "Warren"], ["Martin", "Bernard", "Thomas", "Petit", "Robert", "Richard", "Durand", "Dubois", "Moreau", "Laurent"]),
    "Germany": (["Jamal", "Florian", "Kai", "Joshua", "Leon", "Leroy", "Julian", "Nico", "Maximilian", "karim"], ["Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Schulz", "Hoffmann"]),
    "Italy": (["Nicolò", "Federico", "Alessandro", "Gianluca", "Lorenzo", "Davide", "Riccardo", "Matteo", "Andrea", "Simone"], ["Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano", "Colombo", "Ricci", "Marino", "Greco"]),
    "Portugal": (["Rafael", "Gonçalo", "João", "Bernardo", "Rúben", "Diogo", "Vitinha", "Nuno", "Pedro", "Francisco"], ["Silva", "Santos", "Ferreira", "Pereira", "Oliveira", "Costa", "Rodrigues", "Martins", "Jesus", "Sousa"]),
    "Japan": (["Kaoru", "Takefusa", "Daichi", "Wataru", "Takumi", "Ritsu", "Ao", "Junya", "Keito", "Zion"], ["Sato", "Suzuki", "Takahashi", "Tanaka", "Watanabe", "Ito", "Yamamoto", "Nakamura", "Kobayashi", "Kato"]),
    "Netherlands": (["Xavi", "Cody", "Frenkie", "Virgil", "Matthijs", "Tijjani", "Jeremie", "Brian", "Donyell", "Jurriën"], ["De Jong", "Jansen", "De Vries", "Van Dijk", "Bakker", "Visser", "Smit", "Meijer", "De Boer", "Mulder"])
}

POSICOES = ["GK", "CB", "LB", "RB", "CDM", "CM", "CAM", "LW", "RW", "ST"]

def gerar_id_alfanumerico(usados):
    chars = string.ascii_uppercase + string.digits
    while True:
        codigo = "".join(random.choices(chars, k=7))
        if codigo not in usados:
            usados.add(codigo)
            return codigo

def gerar_atributos_realistas(nacionalidades):
    nac = random.choice(nacionalidades)
    prenomes, sobrenomes = BANCO_NOMES.get(nac, BANCO_NOMES["Brazil"])
    nome = f"{random.choice(prenomes)} {random.choice(sobrenomes)}"
    pos = random.choice(POSICOES)

    tier = random.choices(["wonderkid", "starter", "star", "bench"], weights=[15, 55, 10, 20])[0]
    if tier == "star":
        idade = random.randint(23, 31)
        ovr = random.randint(87, 94)
        pot = min(99, ovr + random.randint(0, 3))
    elif tier == "wonderkid":
        idade = random.randint(16, 20)
        ovr = random.randint(68, 79)
        pot = random.randint(85, 95)
    elif tier == "starter":
        idade = random.randint(21, 32)
        ovr = random.randint(74, 85)
        pot = min(92, ovr + random.randint(0, 5))
    else:
        idade = random.randint(18, 36)
        ovr = random.randint(58, 73)
        pot = min(82, ovr + random.randint(0, 6))

    return nome, nac, idade, pos, ovr, pot
