/**
 * Who is a she and who is a he, so that a dialogue between Marta and Mr Barlow looks and
 * sounds like one. The names people meet in English lessons, in both alphabets a teacher
 * here types in; anybody else is decided by the name itself, the same way every time.
 */
const set = (words: string) => new Set(words.trim().split(/\s+/))

const SHE = set(`
  mrs ms miss lady madam woman girl mother mum mom mummy mommy sister daughter wife aunt auntie
  grandma granny grandmother niece queen princess waitress actress hostess bride heroine witch
  abby abigail ada adele agatha agnes alexandra alice alicia alina alison amanda amber amelia amy
  anastasia andrea angela anita ann anna anne annie april audrey ava barbara beatrice becky bella
  beth betty bianca brenda bridget britney camilla carla carmen carol caroline catherine cathy
  charlotte chloe christina cindy claire clara clare claudia daisy dana daria deborah debbie diana
  donna doris dorothy edith elena eleanor elisa elizabeth ella ellen elsa emily emma erica erin eva
  eve evelyn faith fatima felicity fiona flora florence frances gabriella gina gloria grace greta
  hannah harriet hazel heather heidi helen helena holly hope ida iris irina irene iryna isabel
  isabella ivy jackie jacqueline jane janet jasmine jean jen jenna jennifer jenny jessica jill joan
  joanna josephine joy joyce judith judy julia julie juliet karen kate katerina kateryna katherine
  kathy katie katya kelly kim kitty kristina lana lara laura lauren leah lena leila lesia lidia
  lily linda lisa liza lola lora louise lucia lucy luna lydia lyudmila mabel maggie maisie margaret
  maria mariana marie marina marta martha mary matilda maya megan melanie melissa mia michelle mila
  millie miranda molly monica nadia nancy naomi natalia natalie natasha nicole nina nora oksana
  olena olga olha olivia pamela pat patricia paula pauline penny petra phoebe polly priya rachel
  rebecca rita roberta rosa rose rosie roxy ruby ruth sabrina sally samantha sandra sara sarah
  selena serena sharon sheila shirley silvia simone sofia solomiia sonia sophia sophie stella
  stephanie sue susan susie suzanne svitlana sylvia tamara tania tanya tara teresa tess tetiana
  tina tracy valentina valerie vanessa vera veronica victoria violet virginia wendy yana yulia
  yvonne zoe zoya zara
  whitmore finch stone
  пані панна жінка дівчина мама мати сестра донька дружина тітка бабуся королева принцеса
  аліна алла анастасія ангеліна анна божена валентина валерія вероніка віка вікторія віра галина
  ганна дарина дарія діана еліна єва євгенія злата зоя інна ірина камілла карина катерина катя
  лариса леся лілія любов людмила марина марія марта мілана надія наталія наталка настя ніна оксана
  олена ольга поліна раїса світлана соломія софія таміла таня тетяна уляна христина юлія яна ярина
`)

const HE = set(`
  mr sir lord man boy guy father dad daddy brother son husband uncle grandpa grandad grandfather
  nephew king prince waiter actor host groom hero wizard
  aaron adam adrian ahmed al alan albert alberto alex alexander alfie alfred ali andrew andriy andy
  angus anthony antonio archie arnold arthur artem austin barry basil ben benjamin benji bernard
  bill billy blake bob bobby bogdan bohdan boris brad brandon brian bruce bruno carl carlo carlos
  cedric charles charlie chris christian christopher clive colin connor craig cyril dan daniel danny
  darren dave david dean denis dennis derek dmytro dominic don donald doug douglas duncan dylan eddie
  edgar edward elliot emil eric ernest ethan eugene felix fergus filip finn francis frank franz fred
  freddie frederick gabriel gareth gary gavin geoffrey george gerald gilbert giles glen gordon graham
  greg gregory gus guy hans harold harry harvey henry herbert homer howard hugh hugo ian igor isaac
  ivan jack jacob jake james jamie jason jeff jeremy jerry jim jimmy joe joel john johnny jonathan
  jordan jose joseph josh joshua juan julian justin karl keith ken kenneth kevin kyle lance larry
  laurence lee leo leon leonard lewis liam logan louis luca lucas luigi luis luke malcolm marco marcus
  mario mark martin marvin mason matt matteo matthew maurice max maxim michael miguel mike miles milo
  mohammed mykhailo mykola nathan nazar neil nick nicholas nigel noah norman oleg oleh oleksandr
  oliver omar oscar ostap otto owen pablo patrick paul pavlo pedro percy pete peter petro phil philip
  pierre quentin ralph ray raymond rex richard rick ricky rob robert robin rodney roger roman ron
  ronald rory ross roy rufus rupert russell ryan sam samuel scott sean sebastian serhii seth shane
  sidney simon spencer stan stanley stefan stephen steve steven stewart stuart sven taras ted terry
  theo theodore thomas tim timmy timo timothy toby todd tom tommy tony travis trevor tyler vadym vasyl
  victor vincent viktor vlad volodymyr wallace walter warren wayne wilbur will william winston wolf
  yaroslav yurii zack
  berry novak storm
  пан чоловік хлопець хлопчик тато батько брат син дядько дідусь король принц
  андрій антон артем артур богдан борис вадим валентин валерій василь віктор віталій владислав
  володимир гліб данило денис дмитро євген іван ігор ілля кирило костянтин лев максим марко мартин
  матвій микита микола михайло назар олег олександр олексій орест остап павло петро роман руслан
  сергій станіслав степан тарас тимур тимофій федір юрій яків ярослав
`)

/** The first word that knows decides: Mrs James is a she, and so is Carla in a moustache. */
export function isShe(name: string): boolean | undefined {
  for (const word of name.toLowerCase().match(/\p{L}+/gu) ?? []) {
    if (SHE.has(word)) return true
    if (HE.has(word)) return false
  }

  return undefined
}

/** The student, in a conversation written to them rather than about somebody. */
const YOU = /^(?:you|me|i|ви|ти|я)$/i
export const isYou = (name: string) => YOU.test(name.trim())

/** "Carla in a moustache": who it is, and what they have on today. */
export function dressed(name: string): { self: string; today: string } {
  const [self = name, ...today] = name.trim().split(/\s+(?:with|in|у|в|з|із)\s+/i)
  return { self, today: today.join(' ') }
}

const BESIDES =
  /(?<!\p{L})(?:mr|mrs|ms|miss|sir|lady|lord|dr|doctor|nurse|chef|cook|captain|inspector|detective|professor|officer|the|a|an|пан|пані|лікар|кухар|капітан|детектив)(?!\p{L})\.?/giu

/** The name by itself, without titles, trades or today's clothes. */
export function bareName(name: string): string {
  const self = dressed(name).self.toLowerCase()
  if (isYou(self)) return 'you'

  return self.replace(BESIDES, ' ').replace(/\s+/g, ' ').trim() || self
}

/**
 * Which somebody a name means: Boris the chef, Chef Boris and Boris are one man, with one
 * face and one place in a conversation. Mr Novak and Mrs Novak are still two people.
 */
export function personOf(name: string): string {
  const she = isYou(name) ? undefined : isShe(dressed(name).self)

  return bareName(name) + (she === undefined ? '' : she ? ' (she)' : ' (he)')
}
